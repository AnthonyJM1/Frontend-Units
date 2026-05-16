import type { ListState } from "./types/listTypes";
import type { DLLCommand } from "./components/BlocklyPanel";

//This function takes the current state of the list and an array of commands, and applies those commands to produce a new state of the list.
//It handles all the logic for how each command modifies the list, including adding, deleting, and moving nodes, as well as updating values and changing the head and tail of the list.
//This function is crucial for executing the commands generated from the Blockly workspace and updating the visualization accordingly.
export function applyCommandsToScene(
    state: ListState,
    commands: DLLCommand[]
    ): ListState {
    let newState: ListState = {
        ...state,
        nodes: { ...state.nodes },
    };

    for (const command of commands) {
        switch (command.type) {

        case "new_node": {
            const nodeCount = Object.keys(newState.nodes).length;
            if (nodeCount >= 7) break;

            const newId = `node-${nodeCount + 1}`;
            const oldTail = newState.tail;

            newState.nodes[newId] = {
            id: newId,
            value: command.value,
            prev: oldTail,
            next: null,
            };

            if (oldTail && newState.nodes[oldTail]) {
            newState.nodes[oldTail] = {
                ...newState.nodes[oldTail],
                next: newId,
            };
            }

            newState = {
            ...newState,
            nodes: { ...newState.nodes },
            tail: newId,
            head: newState.head ?? newId,
            current: newState.current ?? newId,
            };
            break;
        }

        case "move_next": {
        if (newState.current && newState.nodes[newState.current]) {
            const nextId = newState.nodes[newState.current].next;
            if (nextId) {
            newState = {
                ...newState,
                current: nextId,
            };
            }
        }
        break;
        }

        case "move_prev": {
            if (newState.current && newState.nodes[newState.current]) {
            const prevId = newState.nodes[newState.current].prev;
            if (prevId) {
                newState = {
                ...newState,
                current: prevId,
                };
            }
            } 
            break;
        }


        case "update_value": {
            if (newState.current && newState.nodes[newState.current]) {
            newState.nodes[newState.current] = {
                ...newState.nodes[newState.current],
                value: command.value,
            };

            newState = {
                ...newState,
                nodes: { ...newState.nodes },
            };
            }
            break;
        }

        case "delete_node": {
            const currentId = newState.current;
            if (!currentId || !newState.nodes[currentId]) break;

            const currentNode = newState.nodes[currentId];
            const prevId = currentNode.prev;
            const nextId = currentNode.next;

            if (prevId && newState.nodes[prevId]) {
            newState.nodes[prevId] = {
                ...newState.nodes[prevId],
                next: nextId,
            };
            }

            if (nextId && newState.nodes[nextId]) {
            newState.nodes[nextId] = {
                ...newState.nodes[nextId],
                prev: prevId,
            };
            }

            const updatedNodes = { ...newState.nodes };
            delete updatedNodes[currentId];

            newState = {
            ...newState,
            nodes: updatedNodes,
            current: nextId ?? prevId ?? null,
            head: newState.head === currentId ? nextId : newState.head,
            tail: newState.tail === currentId ? prevId : newState.tail,
            };
            break;
        }//delete_node

        // insert_after_current can be implemented to portray DLL behavior for inserting a node after the current node.
        case "insert_after_current": {
            const currentId = newState.current;
            if (!currentId || !newState.nodes[currentId]) break;
            const newId = `node-${Object.keys(newState.nodes).length + 1}`;
            if (Object.keys(newState.nodes).length >= 7) break;
            const currentNode = newState.nodes[currentId];
            const nextId = currentNode.next;

            newState.nodes[newId] = {
            id: newId,
            value: command.value,
            prev: currentId,
            next: nextId,
            };
            newState.nodes[currentId] = {
            ...currentNode,
            next: newId,
            };
            if (nextId && newState.nodes[nextId]) {
            newState.nodes[nextId] = {
                ...newState.nodes[nextId],
                prev: newId,
            };
            }
            newState = {
            ...newState,
            nodes: { ...newState.nodes },
            tail: newState.tail === currentId ? newId : newState.tail,
            };
            break;
        }//insert_after_current

        //insert_before_current can be implemented to portray DLL behavior for inserting a node before the current node.
        case "insert_before_current": {
            const currentId = newState.current;
            if (!currentId || !newState.nodes[currentId]) break;
            const newId = `node-${Object.keys(newState.nodes).length + 1}`;
            if (Object.keys(newState.nodes).length >= 7) break;
            const currentNode = newState.nodes[currentId];
            const prevId = currentNode.prev;
            
            newState.nodes[newId] = {
            id: newId,
            value: command.value,
            prev: prevId,
            next: currentId,
            };
            newState.nodes[currentId] = {
            ...currentNode,
            prev: newId,
            };
            if (prevId && newState.nodes[prevId]) {
            newState.nodes[prevId] = {
                ...newState.nodes[prevId],
                next: newId,
            };
            }
            newState = {
            ...newState,
            nodes: { ...newState.nodes },
            head: newState.head === currentId ? newId : newState.head,
            };
            break;
        }//insert_before_current

        //move_current_to_head can be implemented to move the current node to the head of the list, updating all relevant pointers to maintain the integrity of the list structure.
        case "move_current_to_head": {
            const currentId = newState.current;
            const headId = newState.head;
            if (!currentId || !headId || currentId === headId || !newState.nodes[currentId] || !newState.nodes[headId]) {
            break;
            }
            const updatedNodes = { ...newState.nodes };
            const currentNode = updatedNodes[currentId];
            const headNode = updatedNodes[headId];
            const currentPrevId = currentNode.prev;
            const currentNextId = currentNode.next;
            const headNextId = headNode.next;
            // Case 1: current is directly after head
            // head <-> current <-> ...
            if (currentPrevId === headId) {
            updatedNodes[currentId] = {
                ...currentNode,
                prev: null,
                next: headId,
            };
            updatedNodes[headId] = {
                ...headNode,
                prev: currentId,
                next: currentNextId,
            };
            if (currentNextId && updatedNodes[currentNextId]) {
                updatedNodes[currentNextId] = {
                ...updatedNodes[currentNextId],
                prev: headId,
                };
            } else {
                // current was tail
                newState = {
                ...newState,
                tail: headId,
                };
            }
            } else {
            // Reconnect the node before current to head
            if (currentPrevId && updatedNodes[currentPrevId]) {
                updatedNodes[currentPrevId] = {
                ...updatedNodes[currentPrevId],
                next: headId,
                };
            }
            // Reconnect the node after current to head
            if (currentNextId && updatedNodes[currentNextId]) {
                updatedNodes[currentNextId] = {
                ...updatedNodes[currentNextId],
                prev: headId,
                };
            } else {
                // current was tail
                newState = {
                ...newState,
                tail: headId,
                };
            }
            // current moves into head's position
            updatedNodes[currentId] = {
                ...currentNode,
                prev: null,
                next: headNextId,
            };
            // old head moves into current's old position
            updatedNodes[headId] = {
                ...headNode,
                prev: currentPrevId,
                next: currentNextId,
            };
            // Fix the old second node to point back to current
            if (headNextId && updatedNodes[headNextId]) {
                updatedNodes[headNextId] = {
                ...updatedNodes[headNextId],
                prev: currentId,
                };
            }
            }
            newState = {
            ...newState,
            nodes: updatedNodes,
            head: currentId,
            };
            break;
        }//move_current_to_head

        //move_current_to_tail can be implemented to move the current node to the tail of the list, updating all relevant pointers to maintain the integrity of the list structure.
        case "move_current_to_tail": {
            const currentId = newState.current;
            const oldTailId = newState.tail;
            if (!currentId || !newState.nodes[currentId] || currentId === oldTailId) {
                break;
            }
            const updatedNodes = { ...newState.nodes };
            const currentNode = updatedNodes[currentId];
            const prevId = currentNode.prev;
            const nextId = currentNode.next;
            // Detach current from its old position
            if (prevId && updatedNodes[prevId]) {
                updatedNodes[prevId] = {
                ...updatedNodes[prevId],
                next: nextId,
                };
            } else {
                // current was head
                newState = {
                ...newState,
                head: nextId ?? currentId,
                };
            }
            if (nextId && updatedNodes[nextId]) {
                updatedNodes[nextId] = {
                ...updatedNodes[nextId],
                prev: prevId,
                };
            }
            // Move current to end
            updatedNodes[currentId] = {
                ...updatedNodes[currentId],
                prev: oldTailId,
                next: null,
            };
            if (oldTailId && updatedNodes[oldTailId]) {
                updatedNodes[oldTailId] = {
                ...updatedNodes[oldTailId],
                next: currentId,
                };
            }
            newState = {
                ...newState,
                nodes: updatedNodes,
                tail: currentId,
            };
            break;
        }//move_current_to_tail
            
        default:
            break;
        }
        }
    return newState;
}//applyCommandsToScene

//resolveTargetId is a helper function that takes a target identifier (which can be a special keyword like "CURRENT", "HEAD", or "TAIL", or a direct node ID) and resolves it to the actual node ID in the list state. This allows commands to refer to nodes in a more abstract way, making it easier to write commands that operate on the current node, head, or tail without needing to know their specific IDs.
function resolveTargetId(
    targetId: string | null,
    state: ListState
    ): string | null {
    switch (targetId) {
        case "CURRENT":
        return state.current;
        case "HEAD":
        return state.head;
        case "TAIL":
        return state.tail;
        default:
        return targetId;
    }
}//resolveTargetId


