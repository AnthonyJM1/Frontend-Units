import type Blockly from "blockly";
import type { ListState } from "../types/listTypes";
import type { DLLCommand } from "../components/BlocklyPanel";
import { applyCommandsToScene } from "./applyCommandsToScene";

//Defines the types for the commands that can be executed on the list state, as well as the structures for conditions and execution nodes that represent the logic of the blocks in the Blockly workspace. It also includes functions to evaluate conditions, execute commands, and convert Blockly blocks into these structures for execution and Python code generation.
export type CompareOp = "EQ" | "NEQ" | "LT" | "LTE" | "GT" | "GTE";

//Refers to the value references that can be used in conditions, which can either be a direct number or the current value of the node that the UFO is focused on.
export type ValueRef =
  | { kind: "number"; value: number }
  | { kind: "current_value" }
  | { kind: "head_value" }
  | { kind: "tail_value" }
  | { kind: "current_node" }
  | { kind: "head_node" }
  | { kind: "tail_node" };

//Defines the structure of a condition node, which consists of a left value reference, a comparison operator, and a right value reference.
export type ConditionNode = {
  left: ValueRef;
  op: CompareOp;
  right: ValueRef;
};

//Defines the structure of execution nodes, which can be either a command node that represents a single command to be executed on the list state, an if node that represents a conditional statement with then and else branches, or a while node that represents a loop with a condition and a body of execution nodes.
export type ExecutionNode =
  | { type: "command"; command: DLLCommand }
  | {
      type: "if";
      condition: ConditionNode;
      then: ExecutionNode[];
      else?: ExecutionNode[];
    }
  | {
      type: "while";
      condition: ConditionNode;
      body: ExecutionNode[];
    };
//End of ExectutionNode definition

//resolves the value of a ValueRef based on the current state of the list, allowing conditions to be evaluated based on either direct numbers or the current value of the focused node.
export function resolveValueRef(ref: ValueRef, state: ListState): number | null {
  switch (ref.kind) {

    case "number":
      return ref.value;

    case "current_value":
      if (!state.current || !state.nodes[state.current]) return null;
      return state.nodes[state.current].value;

    case "current_node":
      return getNodeIndex(state.current, state);

    case "head_node":
      return getNodeIndex(state.head, state);

    case "tail_node":
      return getNodeIndex(state.tail, state);

    case "head_value":
      if (!state.head || !state.nodes[state.head]) return null;
      return state.nodes[state.head].value;

    case "tail_value":
      if (!state.tail || !state.nodes[state.tail]) return null;
      return state.nodes[state.tail].value;
  }
}//resolveValueRef

//Evaluates a condition based on the left and right value references and the comparison operator, returning a boolean result that can be used to determine the flow of execution in if statements and while loops.
export function evaluateCondition(cond: ConditionNode, state: ListState): boolean {
  const left = resolveValueRef(cond.left, state);
  const right = resolveValueRef(cond.right, state);

  if (left === null || right === null) return false;

  switch (cond.op) {
    case "EQ": return left === right;
    case "NEQ": return left !== right;
    case "LT": return left < right;
    case "LTE": return left <= right;
    case "GT": return left > right;
    case "GTE": return left >= right;
  }
}//evaluateCondition

//Executes a single execution node on the list state, applying commands directly to the state or evaluating conditions and executing branches for if statements and while loops. It returns the new state of the list after the execution of the node.
export function executeNodes(node: ExecutionNode, state: ListState): ListState {
  switch (node.type) {
    case "command":
      return applyCommandsToScene(state, [node.command]);

    case "if":
      if (evaluateCondition(node.condition, state)) {
        return executeTree(node.then, state);
      }
      return node.else ? executeTree(node.else, state) : state;

    case "while": {
      let nextState = state;
      let guard = 0;

      while (evaluateCondition(node.condition, nextState) && guard < 20) {
        nextState = executeTree(node.body, nextState);
        guard++;
      }

      return nextState;
    }
  }
}//executeNode

//Executes a sequence of execution nodes on the list state, allowing for complex logic to be represented as a tree of execution nodes that can include commands, conditionals, and loops. It processes each node in order and returns the final state of the list after all nodes have been executed.
export function executeTree(nodes: ExecutionNode[], state: ListState): ListState {
  let nextState = state;
  for (const node of nodes) {
    nextState = executeNodes(node, nextState);
  }
  return nextState;
}//executeTree

//getNodeIndex uses ID to get the index of the node in the list, which can be used to resolve value references that refer to the current node, head node, or tail node in conditions and commands.
function getNodeIndex(id: string | null, state: ListState): number | null {
  if (!id) return null;

  let current = state.head;
  let index = 0;

  while (current) {
    if (current === id) return index;
    current = state.nodes[current]?.next ?? null;
    index++;
  }

  return null;
}//getNodeIndex

//resolveExecutionNode is a helper function that takes a Blockly block and converts it into an ExecutionNode structure that can be executed on the list state. It handles different types of blocks, including commands, if statements, and while loops, by recursively processing the blocks and their inputs to build the corresponding execution nodes.
export function resolveExecutionToCommands(
  nodes: ExecutionNode[],
  state: ListState
): DLLCommand[] {
  const commands: DLLCommand[] = [];
  let currentState = state;

  for (const node of nodes) {
    switch (node.type) {
      case "command": {
        commands.push(node.command);
        currentState = applyCommandsToScene(currentState, [node.command]);
        break;
      }

      case "if": {
        const branch = evaluateCondition(node.condition, currentState)
          ? node.then
          : node.else ?? [];

        const branchCommands = resolveExecutionToCommands(branch, currentState);
        commands.push(...branchCommands);
        currentState = applyCommandsToScene(currentState, branchCommands);
        break;
      }

      case "while": {
        let guard = 0;

        while (evaluateCondition(node.condition, currentState) && guard < 20) {
          const bodyCommands = resolveExecutionToCommands(node.body, currentState);
          commands.push(...bodyCommands);
          currentState = applyCommandsToScene(currentState, bodyCommands);
          guard++;
        }
        break;
      }
    }
  }

  return commands;
}//resolveExecutionNode



