import  type { ListState } from "../types/listTypes";

//This file contains helper functions for generating sample data for the double linked list, such as creating a random list state with a specified number of nodes. It can be used to quickly populate the scene with different list configurations for testing and demonstration purposes. The getRandomInt function is a utility that generates a random integer between a given minimum and maximum, inclusive, which is used to create nodes with random values and to determine the number of nodes in the sample list.
export function getRandomInt(min: number, max:number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

//creates a sample list state with a specified number of nodes, where each node has a random value between 1 and 100. The nodes are linked together in a doubly linked list structure, with the head and tail pointers set accordingly. This function can be used to quickly generate different list configurations for testing and demonstration purposes.
export const createSampleList = (
    nodeCount: number= getRandomInt (1,6)
): ListState => {
    const nodes: ListState["nodes"] = {};

    for (let i=0; i  < nodeCount; i++){
        const id = i.toString(); 
        nodes[id] = {
            id,
            value: getRandomInt(1, 100),
            prev: i === 0 ? null : (i - 1).toString(),
            next: i === nodeCount - 1 ? null : (i + 1).toString(),
        };
    }

    return {
        nodes,
        head: nodeCount > 0 ? "0" : null,
        tail: nodeCount > 0 ? (nodeCount -1).toString() : null,
        current: nodeCount > 0 ? "0" : null,
    };
};

    