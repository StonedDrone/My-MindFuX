import React from 'react';
import { Node, Link } from '../types';
import { GithubIcon, NotionIcon, FileIcon } from './icons';

interface MindMapProps {
    nodes: Node[];
    links: Link[];
    onNodeDrag: (id: string, x: number, y: number) => void;
    onNodeClick: (node: Node) => void;
    onUpdateNode: (node: Node) => void;
    selectedNodeId: string | null;
    linkingNodeId: string | null;
    isEditMode: boolean;
}

const NODE_HEADER_HEIGHT = 20;

export const MindMap: React.FC<MindMapProps> = ({ nodes, links, onNodeDrag, onNodeClick, onUpdateNode, selectedNodeId, linkingNodeId, isEditMode }) => {
    const [draggingNode, setDraggingNode] = React.useState<{ id: string, x: number, y: number } | null>(null);

    const handleMouseDown = (e: React.MouseEvent<SVGRectElement, MouseEvent>, node: Node) => {
        if (!isEditMode) return;
        e.stopPropagation();
        setDraggingNode({ id: node.id, x: e.clientX - node.x, y: e.clientY - node.y });
    };

    const handleMouseMove = (e: React.MouseEvent<SVGSVGElement, MouseEvent>) => {
        if (draggingNode) {
            onNodeDrag(draggingNode.id, e.clientX - draggingNode.x, e.clientY - draggingNode.y);
        }
    };

    const handleMouseUp = () => {
        setDraggingNode(null);
    };

    const handleNodeClickWrapper = (e: React.MouseEvent, node: Node) => {
        e.stopPropagation();

        if (!isEditMode) {
            const content: string[] = [];
            if (node.githubLink) {
                content.push(`GitHub: ${node.githubLink}`);
            }
            if (node.notionLink) {
                content.push(`Notion: ${node.notionLink}`);
            }
            if (node.files && node.files.length > 0) {
                const fileNames = node.files.map(f => f.name).join(', ');
                content.push(`Files (${node.files.length}): ${fileNames}`);
            }

            if (content.length > 0) {
                alert(`Attachments:\n\n- ${content.join('\n- ')}`);
            }
        } else {
            onNodeClick(node);
        }
    };

    const getLinkPath = (sourceNode: Node, targetNode: Node) => {
        if (!sourceNode || !targetNode) return '';
        const dx = targetNode.x - sourceNode.x;
        const dy = targetNode.y - sourceNode.y;
        
        return `M ${sourceNode.x + sourceNode.width / 2},${sourceNode.y + sourceNode.height / 2} C ${sourceNode.x + sourceNode.width / 2 + dx / 2},${sourceNode.y + sourceNode.height / 2} ${targetNode.x + targetNode.width / 2 - dx / 2},${targetNode.y + targetNode.height / 2} ${targetNode.x + targetNode.width / 2},${targetNode.y + targetNode.height / 2}`;
    };

    return (
        <svg
            id="mind-map-svg"
            className="w-full h-full bg-gray-900 cursor-grab"
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
        >
            <defs>
                <marker
                    id="arrow"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse">
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="#6b7280" />
                </marker>
            </defs>

            {links.map(link => {
                const sourceNode = nodes.find(n => n.id === link.source);
                const targetNode = nodes.find(n => n.id === link.target);
                if (!sourceNode || !targetNode) return null;
                return (
                    <path
                        key={link.id}
                        d={getLinkPath(sourceNode, targetNode)}
                        stroke="#6b7280"
                        strokeWidth="2"
                        fill="none"
                        markerEnd="url(#arrow)"
                    />
                );
            })}

            {nodes.map(node => (
                <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    onClick={(e) => handleNodeClickWrapper(e, node)}
                    className="cursor-pointer"
                >
                    <rect
                        width={node.width}
                        height={node.height}
                        rx="8"
                        fill={node.color}
                        stroke={selectedNodeId === node.id ? '#6366f1' : linkingNodeId === node.id ? '#f59e0b' : '#4b5563'}
                        strokeWidth="2"
                        className="shadow-lg"
                    />
                    <rect
                        onMouseDown={(e) => handleMouseDown(e, node)}
                        width={node.width}
                        height={NODE_HEADER_HEIGHT}
                        rx="8"
                        ry="8"
                        fill="rgba(0,0,0,0.2)"
                        className={isEditMode ? 'cursor-move' : 'cursor-default'}
                    />
                     <foreignObject x="5" y={NODE_HEADER_HEIGHT + 5} width={node.width - 10} height={node.height - NODE_HEADER_HEIGHT - 35}>
                        {React.createElement('div', {
                            xmlns: "http://www.w3.org/1999/xhtml",
                            style: {
                                height: '100%',
                                width: '100%',
                            },
                        }, isEditMode ? (
                            <textarea
                                value={node.text}
                                onChange={(e) => onUpdateNode({ ...node, text: e.target.value })}
                                onMouseDown={e => e.stopPropagation()}
                                onClick={e => e.stopPropagation()}
                                className="w-full h-full p-0 bg-transparent border-none resize-none focus:outline-none"
                                style={{ 
                                    fontSize: `${node.fontSize}px`, 
                                    color: 'white',
                                    overflowWrap: 'break-word',
                                    wordWrap: 'break-word',
                                }}
                            />
                        ) : (
                            <div style={{ 
                                fontSize: `${node.fontSize}px`, 
                                color: 'white',
                                overflowWrap: 'break-word',
                                wordWrap: 'break-word',
                                height: '100%'
                            }}>
                                {node.text}
                            </div>
                        ))}
                    </foreignObject>
                    
                    {(() => {
                        const icons = [];
                        let iconX = 10;
                        const iconY = node.height - 25;
                        const iconSize = 20;
                        const iconMargin = 5;

                        if (node.githubLink) {
                            icons.push(
                                <foreignObject key="github" x={iconX} y={iconY} width={iconSize} height={iconSize}>
                                    <a href={node.githubLink} target="_blank" rel="noopener noreferrer" title={node.githubLink} onClick={e => e.stopPropagation()}>
                                        <GithubIcon className="w-full h-full text-white hover:text-gray-300 transition-colors" />
                                    </a>
                                </foreignObject>
                            );
                            iconX += iconSize + iconMargin;
                        }

                        if (node.notionLink) {
                            icons.push(
                                <foreignObject key="notion" x={iconX} y={iconY} width={iconSize} height={iconSize}>
                                    <a href={node.notionLink} target="_blank" rel="noopener noreferrer" title={node.notionLink} onClick={e => e.stopPropagation()}>
                                        <NotionIcon className="w-full h-full text-white hover:text-gray-300 transition-colors" />
                                    </a>
                                </foreignObject>
                            );
                            iconX += iconSize + iconMargin;
                        }

                        if (node.files && node.files.length > 0) {
                            icons.push(
                                <foreignObject key="files" x={iconX} y={iconY} width={iconSize} height={iconSize}>
                                    <div title={`${node.files.length} file(s) attached`}>
                                        <FileIcon className="w-full h-full text-white" />
                                    </div>
                                </foreignObject>
                            );
                        }

                        return icons;
                    })()}
                </g>
            ))}
        </svg>
    );
};