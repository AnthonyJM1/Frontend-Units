import { useEffect,useState } from "react";
import DoubleLinkedListScene from "./components/DoubleLinkedListScene";
import { applyCommandsToScene } from "./engine/applyCommandsToScene";
import { createSampleList, getRandomInt } from "./engine/sampleData";
import "./App.css";
import BlocklyPanel, { type DLLCommand } from "./components/BlocklyPanel";
import { executeTree,resolveExecutionToCommands,  type ExecutionNode,} from "./engine/interpreter";



//Main App component that renders the title, buttons, the doubly linked list scene, and the Blockly panel.
//It manages the state of the list and the commands from Blockly, allowing users to interact with the list and see the changes in real-time.
function App() {
  const [state, setState] = useState(createSampleList(getRandomInt(1, 5)));
  const [commands, setCommands] = useState<DLLCommand[]>([]);
  const [executionNodes, setExecutionNodes] = useState<ExecutionNode[]>([]);
  const [alienSide, setAlienSide] = useState<"left" | "right">("left");
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  //Derives the program commands from the execution nodes, allowing for a preview of the changes before they are applied to the scene. It also allows for stepping through the commands one by one or running them all at once with play/pause controls.
  const programCommands =
    executionNodes.length > 0
      ? resolveExecutionToCommands(executionNodes, state)
      : commands;

  //Applies the commands to the scene up to the current step index, allowing users to see a preview of the changes before they commit to them by clicking the buttons. It also allows for stepping through the commands one by one or running them all at once with play/pause controls.
  const steppedState = applyCommandsToScene(
    state,
    programCommands.slice(0, stepIndex)
  );

  //The active state of the scene, which is updated as the user steps through the commands or runs them with play/pause controls. It allows for real-time updates to the scene based on the user's interactions with the commands and the buttons.
  const activeState = steppedState;
    const refreshList = (
    ) => {
      const newState = createSampleList(getRandomInt(1, 5));
      setState(newState);
    };

  //Derives the preview focus for the UFO based on the commands that have been executed so far, allowing users to see where the UFO will be focused before they commit to the changes by clicking the buttons. It also allows for stepping through the commands one by one or running them all at once with play/pause controls.
  const previewFocus = derivePreviewFocus(
    programCommands.slice(0, stepIndex),
    activeState.current,
    alienSide
  );

  //Moves the current node indicator of the UFO to the left, for the head address.
  const movePrev= () => {
    if (state.current === state.head) return; // Already at head
      setState((prevState) => ({
        ...prevState,
        current: prevState.nodes[prevState.current!].prev, // Move to previous node
    }));
  }

  //Moves the current node indicator of the UFO to the right, for the tail address.
  const moveNext = () => {
      if (state.current === state.tail) return; // Already at tail
      setState((prevState) => ({
        ...prevState,
        current: prevState.nodes[prevState.current!].next, // Move to next node
      }));
    }

  //Styles the buttons for Head and Tail to be side by side
  const ButtonComponents = () => {
    return (
      <div style = {{
        display: "flex",
        gap: "12px",
        justifyContent: "space-between",
        alignItems: "center",
        flexDirection: "row",
      }}>
        <button
        onClick={movePrev}
        style={{
          marginBottom: "20px",
          padding: "10px 16px",
          borderRadius: "8px",
          border: "none",
          backgroundColor: "#6a0dad",
          color: "white",
          cursor: "pointer",
        }}
        data-testid= "prev-button"
      >
        Prev
      </button>
      <button
        onClick={moveNext}
        style={{
          marginBottom: "20px",
          padding: "10px 16px",
          borderRadius: "8px",
          border: "none",
          backgroundColor: "#6a0dad",
          color: "white",
          cursor: "pointer",
        }}
        data-testid= "next-button"
      >
        Next
      </button>
      </div>
    );
  };  

//Button that returns to the title screen, allowing users to easily navigate back to the main menu and choose a different adventure.
const ReturnToTitleButton = () => {
  return (
    <button
      onClick={() => {
        // Logic to return to title screen
      }}
      style={{
        marginBottom: "20px",
        padding: "10px 16px",
        borderRadius: "8px",
        border: "none",
        backgroundColor: "#ad0d30",
        color: "white",
        cursor: "pointer",
      }}
      data-testid= "return-title-button"
    >
      Return to Title Screen
    </button>
  );
};

//Floating Words that display news, displayed under everything else, allowing users to see important updates or announcements without interrupting their interaction with the scene.
const FloatingNews = () => {
  return (
    <div style={{
      position: "absolute",
      bottom: "220px",
      left: "50%",
      transform: "translateX(-50%)",
      backgroundColor: "rgba(246, 255, 0, 0.8)",
      padding: "10px 20px",
      borderRadius: "8px",
      boxShadow: "0 2px 4px rgba(0, 0, 0, 0.2)",
      fontSize: "18px",
      fontWeight: "bold",
      color: "#333",
    }}
    data-testid= "floating-news"
    >
      Study Session Implementations Coming Soon!
    </div>
  );
}

//Button components to control the Alien's position on the left or right, or next/prev address.Side-by-side styling for the buttons.
  const alienButtonStyle = () => {
    return (
    <div
    style={{
      display: "flex",
      gap: "12px",
      justifyContent: "space-between",
      alignItems: "center",
      flexDirection: "row",
      paddingBottom: "20px",
    }}
    >
      <button onClick={() => setAlienSide("left")} data-testid= "alien-left-button">
        Alien Left
      </button>

      <button onClick={() => setAlienSide("right")} data-testid= "alien-right-button">
        Alien Right
      </button>
    </div>
    );
  };

  //Applies a play/step button
  const PlayStepButton = () => {
    return (
      <div style={{
        display: "flex",
        gap: "12px",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "row",
        paddingBottom: "20px",
      }}>
      <button onClick={() => setStepIndex(0)} data-testid= "reset-button">
          Reset
      </button>

      <button onClick={() => setStepIndex((i) => Math.min(i + 1, programCommands.length))} data-testid= "step-button">
        Step ▶
      </button>

      <button onClick={() => setIsPlaying(true)} data-testid= "run-button">
        Run Program ▶▶
      </button>

      <button onClick={() => setIsPlaying(false)} data-testid= "pause-button">
          Pause ⏸
      </button>

      </div>
    );
  };

  //Applies the commands from Blockly to the scene, allowing users to see a preview of the changes before they commit to them by clicking the buttons. Helper function.
  function derivePreviewFocus(
    commands: DLLCommand[],
    currentNodeId: string | null,
    fallbackSide: "left" | "right"
  ) {
    let side: "left" | "right" = fallbackSide;
    let inspectValue = false;

    for (const command of commands) {
      switch (command.type) {


        case "get_value":
          inspectValue = true;
          break;

        default:
          break;
      }
    }

    return {
      nodeId: currentNodeId,
      side,
      inspectValue,
    };
  }

  //Resets the step index and pauses the animation whenever the commands change, allowing users to start fresh with new commands.
  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [commands, executionNodes]);

//Automatically plays through the commands when the user clicks the Play button, with a delay between each step. It also stops when it reaches the end of the commands or when the user clicks Pause.
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setStepIndex((i) => {
        if (i >= programCommands.length) {
          setIsPlaying(false);
          return i;
        }
        return i + 1;
      });
    }, 500);

    return () => clearInterval(interval);
  }, [isPlaying, programCommands.length]);

  return (
    <div
    //controls the buttons
      style={{
        padding: "20px",
        color: "black",
        backgroundColor: "#ffffff",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center", 
      }}
      data-testid= "app-container"
    >
      <h1
        style={{
          fontSize: "64px",
          marginBottom: "8px",
          textShadow: "0 0 5px #6a0dad",
          color: "black",
          padding: "20px",
          
        }}
        data-testid= "Nebula-heading"
      >🚀 Nebula Doubly Linked List</h1>
      <h2
        style={{
          fontSize: "24px",
          marginBottom: "20px",
          color: "black",
          fontStyle: "italic",
          padding: "10px",
        }}
        data-testid= "Nebula-subheading"
      >
        Become familiar with Doubly Linked List
      </h2>

      <button
        onClick={refreshList}
        style={{
          marginBottom: "20px",
          padding: "10px 16px",
          borderRadius: "8px",
          border: "none",
          backgroundColor: "#6a0dad",
          color: "white",
          cursor: "pointer",
        }}
        data-testid= "refresh-button"
      >
        Refresh Random List
      </button>


      <ButtonComponents />
      {alienButtonStyle()}
      <DoubleLinkedListScene
        state={activeState}
        alienPosition={{
          nodeId: previewFocus.nodeId,
          side: previewFocus.side,
        }}
        inspectingValueNodeId={
          previewFocus.inspectValue ? activeState.current : null
        }
      />
      <BlocklyPanel onCommandsChange={setCommands} onExecutionChange={setExecutionNodes} />
      <PlayStepButton />
      <FloatingNews />
      <ReturnToTitleButton />
    </div>
    
  );
  
}

export default App;

