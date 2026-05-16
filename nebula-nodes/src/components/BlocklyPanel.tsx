import * as Blockly from "blockly";
import React, { useEffect, useRef } from "react";
import "blockly/blocks";
import "blockly/javascript";
import "./BlocklyPanel.css";
import type { CompareOp, ValueRef, ConditionNode, ExecutionNode, } from "../engine/interpreter.ts";
import * as Interpreter from "../engine/interpreter.ts";

// Define the props for the BlocklyPanel component
type Props = {
    initialCode?: string;
    onCommandsChange?: (commands: DLLCommand[]) => void;
    onExecutionChange?: (nodes: ExecutionNode[]) => void;
};

// Define the types of commands that can be generated from the blocks
export type DLLCommand = 
    | { type: "delete_node" }
    | { type: "move_next" }
    | { type: "move_prev" }
    | { type: "update_value"; value: number }
    | { type: "insert_after_current"; value: number }
    | { type: "insert_before_current"; value: number }
    | { type: "move_current_to_head" }
    | { type: "move_current_to_tail" }
    | { type: "get_value"; }
    | { type: "set_head" }
    | { type: "set_tail" }

// Helper function to extract the target node ID from a block, used for set_next and set_prev commands
function getTargetNodeId(block: Blockly.Block | null): string | null {
    if (!block) return null;

    switch (block.type) {
        case "current_node":
        return "CURRENT";
        case "head_node":
        return "HEAD";
        case "tail_node":
        return "TAIL";
        default:
        return null;
    }
}//getTargetNodeId

//getNumberInput helper function to extract number input from a block
function getNumberInput(block: Blockly.Block, inputName: string): string {
    const target = block.getInputTargetBlock(inputName);
    if (!target) return "None";

    if (target.type === "math_number") {
        return String(target.getFieldValue("NUM"));
    }

    return "None";
}//getNumberInput

//indentation helper for Python code generation
function indent(code: string, level: number = 1): string {
    const indentation = "    ".repeat(level);
    return code
        .split("\n")
        .map((line) => (line.trim() ? indentation + line : line))
        .join("\n");
}//indent

//blockToPython is a function that takes a Blockly block and converts it into a Python code string. It handles different types of blocks, including commands that manipulate the list, control structures like if statements and while loops, and value references that can be used in conditions and expressions. This function is essential for generating real-time Python code based on the user's interactions with the Blockly workspace, allowing for a visual programming experience that translates directly into executable code.
function blockToPython(block: Blockly.Block): string {
    switch (block.type) {

        case "delete_node":
        return "dll.delete_current()\n";

        case "move_prev":
        return "dll.current = dll.current.prev\n";

        case "move_next":
        return "dll.current = dll.current.next\n";

        case "update_value": {
            const value = getNumberInput(block, "VALUE");
        return `dll.current.value = ${value}\n`;
        }

        case "insert_after_current": {
            const valueBlock = block.getInputTargetBlock("VALUE");
            const value = valueToPython(valueBlock);
        return `dll.insert_after_current(Node(${value}))\n`;
        }

        case "insert_before_current": {
            const valueBlock = block.getInputTargetBlock("VALUE");
            const value = valueToPython(valueBlock);
        return `dll.insert_before_current(Node(${value}))\n`;
        }

        case "move_current_to_head": {
        return "dll.move_current_to_head()\n";
        }
        
        case "move_current_to_tail": {
        return "dll.move_current_to_tail()\n";
        }

        case "get_value": {
        const nodeBlock = block.getInputTargetBlock("NODE");
        const nodeExpr = valueToPython(nodeBlock);
        return `${nodeExpr}.value`;
        }

        case "math_number":
        return String(block.getFieldValue("NUM"));

        case "logic_compare": {
        const aBlock = block.getInputTargetBlock("A");
        const bBlock = block.getInputTargetBlock("B");
        const a = valueToPython(aBlock);
        const b = valueToPython(bBlock);

        const opMap: Record<string, string> = {
            EQ: "==",
            NEQ: "!=",
            LT: "<",
            LTE: "<=",
            GT: ">",
            GTE: ">=",
        };

        const op = opMap[block.getFieldValue("OP")] ?? "==";
        return `${a} ${op} ${b}`;
        }

        case "controls_if": {
            const condBlock = block.getInputTargetBlock("IF0");
            const doBlock = block.getInputTargetBlock("DO0");
            const elseBlock = block.getInputTargetBlock("ELSE");

            let code = `if ${valueToPython(condBlock)}:\n`;
            code += indent(statementToPython(doBlock));

            if (elseBlock) {
                code += `else:\n`;
                code += indent(statementToPython(elseBlock));
            }

        return code;
        }   

        // These blocks represent references to important nodes in the list and are used for set_next/set_prev commands. They don't generate standalone code but are converted to Python expressions when referenced by other blocks.
        // For example, a "set_next" block referencing "current_node" would generate code like "dll.current.next = ...", while referencing "head_node" would generate "dll.head.next = ...", etc.
        case "current_node":
            return "dll.current";

        // The head and tail blocks are similar, but they reference the head and tail of the list instead of the current node.
        case "head_node":
            return "dll.head";

        case "tail_node":
            return "dll.tail";

        case "controls_while": {
            const condBlock = block.getInputTargetBlock("COND");
            const bodyBlock = block.getInputTargetBlock("DO");

            let code = `while ${valueToPython(condBlock)}:\n`;
            code += indent(statementToPython(bodyBlock));
        return code;
        }

        default:
            return `# Unsupported block: ${block.type}\n`;
    }
}//blockToPython

// Convert a block to a DLLCommand
function blockToCommand(block: Blockly.Block): DLLCommand | null {
    switch (block.type) {
        case "delete_node":
        return { type: "delete_node" };

        case "move_next":
        return { type: "move_next" };

        case "move_prev":
        return { type: "move_prev" };

        case "update_value":
        return {
            type: "update_value",
            value: Number(getNumberInput(block, "VALUE")),
        };

        case "insert_after_current":
        return {
            type: "insert_after_current",
            value: Number(getNumberInput(block, "VALUE")),
        };

        case "insert_before_current":
        return {
            type: "insert_before_current",
            value: Number(getNumberInput(block, "VALUE")),
        };

        case "move_current_to_head":
        return { type: "move_current_to_head" };

        case "move_current_to_tail":
        return { type: "move_current_to_tail" };

        case "get_value":
        return { type: "get_value" };

        default:

    return null;
    }
}//blockToCommand

// Convert a chain of blocks to a list of commands
function chainToCommands(block: Blockly.Block | null): DLLCommand[] {
    const commands: DLLCommand[] = [];

    while (block) {
        const cmd = blockToCommand(block);
        if (cmd) commands.push(cmd);
        block = block.getNextBlock();
    }

    return commands;
    }

    function workspaceToCommands(workspace: Blockly.Workspace): DLLCommand[] {
    const topBlocks = workspace.getTopBlocks(true);
    return topBlocks.flatMap((block) => chainToCommands(block));
}//chainToCommands

// Convert a chain of blocks to Python code
function chainToPython(block: Blockly.Block | null): string {
    let output = "";

    while (block) {
        output += blockToPython(block);
        block = block.getNextBlock();
    }
    return output;
}//chainToPython



// Convert the entire workspace to Python code as well as a starter snippet of code to begin with other lines of code.
function workspaceToPython(workspace: Blockly.Workspace): string {
    const topBlocks = workspace.getTopBlocks(true);

    let code = [
        "class Node:",
        indent([
            "def __init__(self, value=None):",
            indent([
                "self.value = value",
                "self.next = None",
                "self.prev = None",
            ].join("\n")),
        ].join("\n")),
        "",
        "class DoublyLinkedList:",
        indent([
            "def __init__(self):",
            indent([
                "self.head = None",
                "self.tail = None",
                "self.current = None",
            ].join("\n")),
        ].join("\n")),
        "",
        "dll = DoublyLinkedList()",
        "",
    ].join("\n");

    for (const block of topBlocks) {
        code += chainToPython(block);
    }

    return code;
}//workspacetoPython

//BlocklyPanel main component that provides the blocks to be interacted with by the user.
export default function BlocklyPanel ({ onCommandsChange, onExecutionChange }: Props) {
    const blocklyDiv = useRef<HTMLDivElement | null>(null);
    const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);
    const [pythonCode, setPythonCode] = React.useState("");

    useEffect(() => {
        if (!blocklyDiv.current || workspaceRef.current) return;
        

//Defining Block
        //move_next block
        Blockly.Blocks["move_next"] = {
            init: function () {
                this.appendDummyInput().appendField("move next");
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(60);
            }
        };

        //move_prev block
        Blockly.Blocks["move_prev"] = {
            init: function () {
                this.appendDummyInput().appendField("move prev");
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(60);
            }
        };
        
        //delete node block
        Blockly.Blocks["delete_node"] = {
            init: function () {
                this.appendDummyInput().appendField("delete node");
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(45);
            }
        };

        //update value in node block
        Blockly.Blocks["update_value"] = {
            init: function () {
                this.appendValueInput("VALUE")
                    .setCheck("Number")
                    .appendField("update value to");
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(120);
            }
        };

        //insert_after_current block
        Blockly.Blocks["insert_after_current"] = {
            init: function () {
                this.appendValueInput("VALUE")
                    .setCheck("Number")
                    .appendField("insert after current with value");
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(150);
            }
        };

        //insert_before_current block
        Blockly.Blocks["insert_before_current"] = {
            init: function () {
                this.appendValueInput("VALUE")
                    .setCheck("Number")
                    .appendField("insert before current with value");
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(150);
            }
        };

        //move_current_to_head block
        Blockly.Blocks["move_current_to_head"] = {
            init: function () {
                this.appendDummyInput().appendField("move current to head");
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(200);
            }
        };

        //move_current_to_tail block
        Blockly.Blocks["move_current_to_tail"] = {
            init: function () {
                this.appendDummyInput().appendField("move current to tail");
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(200);
            }
        };

        //controls if block
        Blockly.Blocks["controls_if"] = {
            init: function () {
                this.appendValueInput("IF0")
                    .setCheck("Boolean")
                    .appendField("if");

                this.appendStatementInput("DO0")
                .appendField("do");

                this.appendStatementInput("ELSE")
                .appendField("else");

                this.setPreviousStatement(true);
                this.setNextStatement(true);
                this.setColour(20);
            }
        };

        //while block
        Blockly.Blocks["controls_while"] = {
            init: function () {
                this.appendValueInput("COND")
                    .setCheck("Boolean")
                    .appendField("while");
                this.appendStatementInput("DO")
                    .appendField("do");
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(285);
            }
        };

        //logic compare block
        Blockly.Blocks["logic_compare"] = {
            init: function () {
                this.appendValueInput("A");
                this.appendDummyInput()
                .appendField(new Blockly.FieldDropdown([
                    ["==", "EQ"],
                    ["!=", "NEQ"],
                    ["<", "LT"],
                    ["<=", "LTE"],
                    [">", "GT"],
                    [">=", "GTE"],
                ]), "OP");
                this.appendValueInput("B");

                this.setOutput(true, "Boolean");
                this.setColour(210);
            }
        };

        //math number block
        Blockly.Blocks["math_number"] = {
            init: function () {
                this.appendDummyInput().appendField(new Blockly.FieldNumber(0), "NUM");
                this.setOutput(true, "Number");
                this.setColour(175);
            }
        };

        //set next block
        Blockly.Blocks["set_next"] = {
            init: function () {
                this.appendValueInput("NODE")
                    .setCheck(null)
                    .appendField("set next");
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(90);
            }
        };

        //set prev block
        Blockly.Blocks["set_prev"] = {
            init: function () {
                this.appendValueInput("NODE")
                    .setCheck(null)
                    .appendField("set prev of");
                this.setPreviousStatement(true, null);
                this.setNextStatement(true, null);
                this.setColour(20); 
            }
        };

        //get value block
        Blockly.Blocks["get_value"] = {
            init: function () {
                this.appendValueInput("NODE")
                    .setCheck(null)
                    .appendField("get value of");
                this.setOutput(true, null);
                this.setColour(210);
            }
        };

        //current_node block
        Blockly.Blocks["current_node"] = {
            init: function () {
                this.appendDummyInput().appendField("current");
                this.setOutput(true, null);
                this.setColour(300);
            }
        };

        //head_node block
        Blockly.Blocks["head_node"] = {
            init: function () {
                this.appendDummyInput().appendField("head");
                this.setOutput(true, null);
                this.setColour(300);
            }
        };

        //tail_node block
        Blockly.Blocks["tail_node"] = {
            init: function () {
                this.appendDummyInput().appendField("tail");
                this.setOutput(true, null);
                this.setColour(300);
            }
        };

        // Initialize Blockly workspace
        workspaceRef.current = Blockly.inject(blocklyDiv.current, {
            toolbox: `
                <xml>
                    <block type="update_value"></block>
                    <block type="math_number"></block>
                    <block type="insert_after_current"></block>
                    <block type="insert_before_current"></block>
                    <block type="move_current_to_head"></block>
                    <block type="move_current_to_tail"></block>
                    <block type="move_next"></block>
                    <block type="move_prev"></block>
                    <block type="delete_node"></block>
                    <block type="get_value"></block>
                    <block type="current_node"></block>
                    <block type="head_node"></block>
                    <block type="tail_node"></block>
                    <block type="controls_if"></block>
                    <block type="logic_compare"></block>
                    <block type="controls_while"></block>
                </xml>
                
                `,
                scrollbars: true,

                move: {
                    drag: true,
                    wheel: true,
                    scrollbars: true,
                },
                trashcan: true,
                horizontalLayout: false,
                toolboxPosition: "start",
                
        });
        
        // Resize the workspace to fit the container
        setTimeout(() => {
            if (workspaceRef.current) {
                Blockly.svgResize(workspaceRef.current);
            }
        }, 50);
        // Listen for changes in the workspace and update Python code and commands accordingly
        workspaceRef.current.addChangeListener((event) => {
            if (event.type === Blockly.Events.UI) return;

            if (!workspaceRef.current) return;

        const python = workspaceToPython(workspaceRef.current);
        setPythonCode(python);

        const commands = workspaceToCommands(workspaceRef.current);
        onCommandsChange?.(commands);

        const execution = workspaceToExecution(workspaceRef.current);
        onExecutionChange?.(execution);
        });

        return () => {
            workspaceRef.current?.dispose();
            workspaceRef.current = null;  
        }
    },
    []);
// Render the Blockly workspace and the generated Python code
    return (
    //controls the buttons
    <div
        style={{
        display: "flex",
        width: "100%",
        height: "480px",
        gap: "20px",
        marginTop: "20px",
        alignItems: "stretch",
        }}
    >
        {/* LEFT: BLOCKLY */}
        <div
        style={{
            flex: 3,
            minWidth: "100px",
            background: "#111827",
            borderRadius: "14px",
            overflow: "hidden",
        }}
        data-testid= "blockly-container"
    >
        <div ref={blocklyDiv} style={{ width: "100%", height: "100%" }} />
        </div>

        {/* RIGHT: Python */}
        <div
        style={{
            flex: 1,
            minWidth: "280px",
            maxWidth: "1000px",
            background: "#1f2937",
            borderRadius: "14px",
            padding: "16px",
            color: "white",
            fontFamily: "monospace",
            overflowY: "auto",
            boxSizing: "border-box",
        }}
        data-testid= "python-output-container"
        >
        <h3  style={{ marginTop: 0 }}> Real-Time Python Output </h3>
        <pre   style={{
    whiteSpace: "pre",
    margin: 0,
    textAlign: "left",
    overflowX: "auto",
    fontFamily: "monospace",
    fontSize: "14px",}}
>
            {pythonCode || "// Build blocks to see output..."}
        </pre>
        </div>
    </div>
    );
}//BlocklyPanel

// Convert a block to Python code
function valueToPython(block: Blockly.Block | null): string {
    if (!block) return "None";
    return blockToPython(block).trim();
}//valueToPython

// Convert a chain of blocks to a list of commands
function statementToPython(block: Blockly.Block | null): string {
    if (!block) return "pass\n";
    return chainToPython(block);
}//statementToPython

    //Creating the workspace for execution nodes, allowing for chaining of blocks in the Blockly workspace to create a sequence of commands and control flow structures that can be executed on the list state.
function workspaceToExecution(workspace: Blockly.Workspace): ExecutionNode[] {
    const blocks = workspace.getTopBlocks(false);
    return blocks.flatMap((block) => chainToExecution(block));
}//workspaceToExecution

//creating the chain to execution for the blocks, allowing for sequences of commands and control flow structures to be represented in the AST. This function takes a block that represents a sequence of blocks (like the "DO" part of an if statement) and converts it into an array of ExecutionNodes that can be executed in order.
function chainToExecution(block: Blockly.Block | null): ExecutionNode[] {
    const nodes: ExecutionNode[] = [];
    let current = block;
    while (current) {const node = blockToExecutionNode(current);
        if (node) {
            nodes.push(node);
        }
        current = current.getNextBlock();
    }
    return nodes;
}//workspaceToExecution

//Using the blockToExecutionNode function to convert Blockly blocks into execution nodes that can be executed on the list state, allowing users to visually program the behavior of the list through the Blockly interface. This function handles different types of blocks, including control structures like if statements and while loops, as well as individual commands that manipulate the list.
function blockToCondition(block: Blockly.Block | null): ConditionNode | null {
    if (!block || block.type !== "logic_compare") return null;

    const left = blockToValueRef(block.getInputTargetBlock("A"));
    const right = blockToValueRef(block.getInputTargetBlock("B"));
    const op = block.getFieldValue("OP") as CompareOp

    if (!left || !right) return null;

    return { left, op, right };
}//blockToCondition

//Creating a block reference to a ValueRef, which can be used in conditions to refer to either a direct number or the current value of the focused node. This function checks the type of the block and extracts the relevant information to create the appropriate ValueRef structure.
function blockToValueRef(block: Blockly.Block | null): ValueRef | null {
    if (!block) return null;

    switch (block.type) {
        case "math_number":
        return {
            kind: "number",
            value: Number(block.getFieldValue("NUM")),
        };

        case "current_node":
        return { kind: "current_node" };

        case "head_node":
        return { kind: "head_node" };

        case "tail_node":
        return { kind: "tail_node" };

        case "get_value": {
            const target = block.getInputTargetBlock("NODE");
            const ref = blockToValueRef(target);

            if (!ref) return null;

            if (ref.kind === "current_node") return { kind: "current_value" };
            if (ref.kind === "head_node") return { kind: "head_value" };
            if (ref.kind === "tail_node") return { kind: "tail_value" };

            return null;
        }
    }

    return null;
}//blockToValueRef

//Creating the AST and command generation for the blocks, as well as the Python code generation for the blocks. This file is responsible for defining the blocks, converting them to commands that can be executed on the list state, and generating Python code that represents the logic of the blocks for educational purposes. The BlocklyPanel component renders the Blockly workspace and listens for changes to update the commands and Python code in real-time as users interact with the blocks.
function blockToExecutionNode(block: Blockly.Block): ExecutionNode | null {
    switch (block.type) {
        case "controls_if": {
            const condition =blockToCondition(block.getInputTargetBlock("IF0"));
            if (!condition) return null;

            return {
                type: "if",
                condition,
                then: chainToExecution(block.getInputTargetBlock("DO0")),
                else: chainToExecution(block.getInputTargetBlock("ELSE")),
            };
        }
        case "controls_while": {
            const condition = blockToCondition(block.getInputTargetBlock("COND"));
            if (!condition) return null;

            return {
                type: "while",
                condition,
                body: chainToExecution(block.getInputTargetBlock("DO")),
            };
        }
        
        default:
            const cmd = blockToCommand(block);
            return cmd ? { type: "command", command: cmd } : null;
    }
}//blockToExecutionNode
