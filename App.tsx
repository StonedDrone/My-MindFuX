import React, { useState, useEffect } from 'react';
import { LandingPage } from './components/LandingPage';
import { MindMap } from './components/MindMap';
import { Toolbar } from './components/Toolbar';
import { NodeEditor } from './components/NodeEditor';
import { Node, Link, MindMapData } from './types';
import { saveAsPng, saveAsJson } from './utils/fileUtils';

const uuid = () => `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

const initialNodes: Node[] = [
    { id: 'root', x: 400, y: 100, text: 'Central Idea', color: '#6366f1', width: 150, height: 80, fontSize: 16 },
    { id: 'child1', x: 200, y: 300, text: 'Branch 1', color: '#8b5cf6', width: 150, height: 80, fontSize: 14 },
    { id: 'child2', x: 600, y: 300, text: 'Branch 2', color: '#ec4899', width: 150, height: 80, fontSize: 14 },
];

const initialLinks: Link[] = [
    { id: uuid(), source: 'root', target: 'child1' },
    { id: uuid(), source: 'root', target: 'child2' },
];

function App() {
    const [isMapping, setIsMapping] = useState(false);
    const [nodes, setNodes] = useState<Node[]>(initialNodes);
    const [links, setLinks] = useState<Link[]>(initialLinks);
    const [selectedNode, setSelectedNode] = useState<Node | null>(null);
    const [isEditMode, setIsEditMode] = useState(true);
    const [linkingState, setLinkingState] = useState<{ sourceId: string | null }>({ sourceId: null });
    const [mapHistory, setMapHistory] = useState<string[]>([JSON.stringify({ nodes: initialNodes, links: initialLinks })]);
    const [historyIndex, setHistoryIndex] = useState(0);

    const updateHistory = (newNodes: Node[], newLinks: Link[]) => {
        const newMapState = JSON.stringify({ nodes: newNodes, links: newLinks });
        if (newMapState === mapHistory[historyIndex]) return;

        const newHistory = mapHistory.slice(0, historyIndex + 1);
        newHistory.push(newMapState);
        setMapHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
    };

    const handleNodeDrag = (id: string, x: number, y: number) => {
        const newNodes = nodes.map(n => n.id === id ? { ...n, x, y } : n);
        setNodes(newNodes);
        updateHistory(newNodes, links);
    };
    
    const handleNodeClick = (node: Node) => {
        if (!isEditMode) {
            setSelectedNode(null);
            return;
        }

        if (linkingState.sourceId) {
            if (linkingState.sourceId !== node.id) {
                const newLink = { id: uuid(), source: linkingState.sourceId, target: node.id };
                const newLinks = [...links, newLink];
                setLinks(newLinks);
                updateHistory(nodes, newLinks);
            }
            setLinkingState({ sourceId: null });
        } else {
            setSelectedNode(node);
        }
    };
    
    const handleAddNode = () => {
        const newNode: Node = {
            id: uuid(),
            x: window.innerWidth / 2 - 75,
            y: window.innerHeight / 2 - 40,
            text: 'New Node',
            color: '#10b981',
            width: 150,
            height: 80,
            fontSize: 14
        };
        const newNodes = [...nodes, newNode];
        setNodes(newNodes);
        updateHistory(newNodes, links);
    };

    const handleUpdateNode = (updatedNode: Node) => {
       const newNodes = nodes.map(n => n.id === updatedNode.id ? updatedNode : n);
        setNodes(newNodes);
        if (selectedNode?.id === updatedNode.id) {
            setSelectedNode(updatedNode);
        }
        updateHistory(newNodes, links);
    };

    const handleExportPng = () => {
        saveAsPng('mind-map-svg', 'mind-map.png');
    };

    const handleExportJson = () => {
        saveAsJson({ nodes, links }, 'mind-map.json');
    };

    const handleImportJson = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target?.result as string) as MindMapData;
                    if (data.nodes && data.links) {
                        setNodes(data.nodes);
                        setLinks(data.links);
                        setSelectedNode(null);
                        const newMapState = JSON.stringify(data);
                        setMapHistory([newMapState]);
                        setHistoryIndex(0);
                    }
                } catch (error) {
                    console.error('Error parsing JSON file', error);
                    alert('Invalid JSON file.');
                }
            };
            reader.readAsText(file);
        }
    };

    const handleStartLinking = () => {
        if (selectedNode) {
            setLinkingState({ sourceId: selectedNode.id });
            setSelectedNode(null);
        } else {
            alert('Please select a node to start linking from.');
        }
    };

    const handleGoBack = () => {
        if (historyIndex > 0) {
            const newIndex = historyIndex - 1;
            const previousState = JSON.parse(mapHistory[newIndex]);
            setNodes(previousState.nodes);
            setLinks(previousState.links);
            setHistoryIndex(newIndex);
        }
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setSelectedNode(null);
                setLinkingState({ sourceId: null });
            }
            if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
                e.preventDefault();
                handleGoBack();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [historyIndex]);

    if (!isMapping) {
        return <LandingPage onStart={() => setIsMapping(true)} />;
    }

    return (
        <div className="w-screen h-screen overflow-hidden bg-gray-900 text-white">
            <Toolbar
                onAddNode={handleAddNode}
                onExportPng={handleExportPng}
                onExportJson={handleExportJson}
                onImportJson={handleImportJson}
                isEditMode={isEditMode}
                setIsEditMode={setIsEditMode}
                onStartLinking={handleStartLinking}
                onGoBack={handleGoBack}
                mapHistory={mapHistory}
            />
            <MindMap
                nodes={nodes}
                links={links}
                onNodeDrag={handleNodeDrag}
                onNodeClick={handleNodeClick}
                onUpdateNode={handleUpdateNode}
                selectedNodeId={selectedNode?.id || null}
                linkingNodeId={linkingState.sourceId}
                isEditMode={isEditMode}
            />
            {selectedNode && isEditMode && (
                <NodeEditor
                    node={selectedNode}
                    onUpdateNode={handleUpdateNode}
                    onClose={() => setSelectedNode(null)}
                />
            )}
        </div>
    );
}

export default App;