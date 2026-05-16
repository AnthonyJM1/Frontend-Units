# 🚀 Nebula Doubly Linked List (engine level)

==========================
BlockPanel.css

The main visual component to the BlocklyPanel that provides the wanted spacing.

==========================
BlocklyPanel.tsx

This file is in charge of execution of the nodes as well as the configuration and communication between the
python panel, the BlocklyPanel, as well as the visual itself. This provides the visuals to the 
Blockly component and the different components that need to interact with the other
components of the parts of the app. It also provides organization for the different commands and features of the Blockly Panel.

==========================
DoubleLinkedListScene.css

This provides the main visuals to the space visual as well as the dimensions of that component.

==========================
DoubleLinkedListScene.tsx

This file shows the organization of the visuals in the space component. This also organizes and maintains the structure when given execute nodes that would affect the location of the head, current, and tail nodes. This also helps include the UFONodes into the scene itself.

==========================
UFONode.tsx

This file will create the UFONode as well as their states, regarding current and the alien inside that will be controlled by the move prev and move next buttons that indicate the address nodes within the node itself.