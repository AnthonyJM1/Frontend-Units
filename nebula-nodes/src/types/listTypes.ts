export type NodeId = string;

export type ListNode = {
    id: NodeId;
    value: number;
    prev: NodeId | null;
    next: NodeId | null;
};

export type ListState = {
    nodes: Record<NodeId, ListNode>;
    head: NodeId | null;
    tail: NodeId | null;
    current: NodeId | null;
};