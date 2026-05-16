import type { ListState } from "../types/listTypes";
import UfoNode from "./UFONode";
import "./DoubleLinkedListScene.css";
import type { ValueRef } from "../engine/interpreter";

type Props = {
  state: ListState;
  alienPosition: {
    nodeId: string | null;
    side: "left" | "right";
  };
  inspectingValueNodeId: string | null;
};

//Using blockly to build nested commands like if statements and loops will require a more complex execution model, 
//  we build an execution tree from the commands and then execute it step by step, allowing for branching and looping logic.
//  This will likely involve defining a new type to represent the execution nodes, which can be either simple commands or control structures with their own nested commands.
//Resolves a value reference to its actual value based on the current state of the list. It handles references to the current node, head, tail, and can be extended to support more complex references as needed for condition evaluation and command execution.
function getOrderedNodes(state: ListState) {
  const ordered: Array<(typeof state.nodes)[string]> = [];
  const visited = new Set<string>();

  let currentId = state.head;

  while (currentId && state.nodes[currentId] && !visited.has(currentId)) {
    ordered.push(state.nodes[currentId]);
    visited.add(currentId);
    currentId = state.nodes[currentId].next;
  }

  return ordered;
}//getOrderedNodes

//resolves a value reference to its actual value based on the current state of the list. It handles references to the current node, head, tail, and can be extended to support more complex references as needed for condition evaluation and command execution.
export function resolveValueRef(
  ref: ValueRef,
  state: ListState
): number | null {
  switch (ref.kind) {
    case "number":
      return ref.value;
    case "current_value":
      if (!state.current || !state.nodes[state.current]) return null;
      return state.nodes[state.current].value;
  }
}//resolveValueRef

//recomputeHead is a helper function that can be used to recalculate the head of the list after operations that might change it, such as deletions or moves. It ensures that the head pointer always points to the correct node in the list, maintaining the integrity of the list structure.
function recomputeHead(state: ListState): string | null {
  const visited = new Set<string>();
  let currentId = state.tail;

  while (
    currentId &&
    state.nodes[currentId] &&
    state.nodes[currentId].prev &&
    !visited.has(currentId)
  ) {
    visited.add(currentId);
    currentId = state.nodes[currentId].prev;
  }

  return currentId ?? state.head;
}//recomputeHead

//recomputeTail is a helper function that can be used to recalculate the tail of the list after operations that might change it, such as deletions or moves. It ensures that the tail pointer always points to the correct node in the list, maintaining the integrity of the list structure.
function recomputeTail(state: ListState): string | null {
  const visited = new Set<string>();
  let currentId = state.head;

  while (
    currentId &&
    state.nodes[currentId] &&
    state.nodes[currentId].next &&
    !visited.has(currentId)
  ) {
    visited.add(currentId);
    currentId = state.nodes[currentId].next;
  }

  return currentId ?? state.tail;
}//recomputeTail

// The execution engine will need to maintain an execution context that includes the current state of the list, a pointer to the current execution node, and any necessary variables for control flow (like loop counters or condition results). It will step through the execution tree, applying commands to the state and updating the context as needed to handle branching and looping logic.
export default function DoubleLinkedListScene({
  state,
  alienPosition,
  inspectingValueNodeId,
}: Props) {
  const nodes = getOrderedNodes(state);
  const indexMap = new Map<string, number>();
nodes.forEach((node, index) => {
  indexMap.set(node.id, index);
});

function formatPointer(id: string | null) {
  if (!id) return "null";
  const displayIndex = indexMap.get(id);
  return displayIndex !== undefined ? String(displayIndex) : "null";
}

  return (
    <div
      className="space-window"
      data-testid= "double-linked-list-scene"
      style={{
        position: "relative",
        width: "100%",
        height: "290px",
      }}
    >
      <div className="star-layer passing-star" />
      <div className="star-layer star-layer-1" />
      <div className="star-layer star-layer-2" />
      <div className="star-layer star-layer-3" />
      
      <div
        className="ufo-row"
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          alignContent: "center",
          gap: "10px",
          width: "100%",
          height: "100%",
          flexWrap: "nowrap",
        }}
      >
        {nodes.map((node) => (
  <UfoNode
    key={node.id}
    value={node.value}
    prev={formatPointer(node.prev)}
    next={formatPointer(node.next)}
    isHead={state.head === node.id}
    isTail={state.tail === node.id}
    isCurrent={node.id === state.current}
    alienSide={
      alienPosition.nodeId === node.id
        ? alienPosition.side
        : null
    }
    isInspectingValue={inspectingValueNodeId === node.id}
  />
))}

      </div>
    </div>
  );
}//DoubleLinkedListScene


