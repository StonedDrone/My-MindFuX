export interface Node {
    id: string;
    x: number;
    y: number;
    text: string;
    color: string;
    width: number;
    height: number;
    fontSize: number;
    githubLink?: string;
    notionLink?: string;
    files?: { name: string; data: string }[];
}

export interface Link {
    id: string;
    source: string; // source node id
    target: string; // target node id
}

export interface MindMapData {
    nodes: Node[];
    links: Link[];
    rootId?: string;
}