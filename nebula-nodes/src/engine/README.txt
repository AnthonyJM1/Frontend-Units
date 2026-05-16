# 🚀 Nebula Doubly Linked List (engine level)

===========================
applyCommandsToScene.ts

This file uses the liststate to create an execution list of different steps or lines of execution that relate to commands that would be linked to the Blockly components that ultimate would provide logic to the visuals.

===========================
interpreter.ts

This file is in charge of the logic and algorithm that would provide an understanding of key areas of the data strucutre such as the current node, the tail node, head node as well as other key spots.

Within the file there are components that provide execution trees that will organize and executre the instructions that are being layed out by the user using Blockly. 

This file also handles the execution and logic behind the while loops and if statements that oculd not be implented in a linear procedure like some of the more surface level blocks like move_next.

============================
sampleData.ts

This file is primarily used for the random list generator that would create a list of nodes 1-5 that can be created but also maintain that the list will never go greater than 7.
