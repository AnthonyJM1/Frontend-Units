# 🚀 Nebula Doubly Linked List

An interactive visual learning tool for understanding **Doubly Linked Lists**, built with React, TypeScript, and Blockly.

This project allows users to **manipulate and explore a doubly linked list in real-time** using both buttons and block-based programming.

---

## Overview

Nebula Nodes is a visual and interactive environment where users can:

- Navigate through a doubly linked list
- Execute operations step-by-step
- Use Blockly to generate list operations
- Watch changes happen in real-time through a dynamic UI

The goal is to make data structures **intuitive, visual, and engaging**.

---

## Features

### Interactive List Navigation
- Move through the list using:
  - `Prev` (move toward head)
  - `Next` (move toward tail)
- UFO indicator shows the current node focus

### 🧠 Blockly Integration
- Build programs using visual blocks
- Convert blocks into executable commands
- Preview behavior before execution

### ⏯ Execution Controls
- Step through commands one-by-one
- Run full program automatically
- Pause execution at any time
- Reset progress instantly

### 🔁 Dynamic List Generation
- Generate random lists for practice:
```ts
createSampleList(getRandomInt(1, 5))