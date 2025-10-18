import React, { useState, useEffect, useRef } from 'react';
import { Node } from '../types';
import { useDebounce } from '../hooks/useDebounce';
import { GithubIcon, NotionIcon, FileIcon } from './icons';
import { fileToBase64 } from '../utils/fileUtils';

interface NodeEditorProps {
    node: Node | null;
    onUpdateNode: (node: Node) => void;
    onClose: () => void;
}

export const NodeEditor: React.FC<NodeEditorProps> = ({ node, onUpdateNode, onClose }) => {
    const [editedNode, setEditedNode] = useState<Node | null>(node);
    const debouncedNode = useDebounce(editedNode, 500);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setEditedNode(node);
    }, [node]);

    useEffect(() => {
        if (debouncedNode && JSON.stringify(debouncedNode) !== JSON.stringify(node)) {
            onUpdateNode(debouncedNode);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debouncedNode]);

    if (!editedNode) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setEditedNode(prev => prev ? { ...prev, [name]: name === 'fontSize' ? parseInt(value) : value } : null);
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            try {
                const base64 = await fileToBase64(file) as string;
                const newFile = { name: file.name, data: base64 };
                setEditedNode(prev => prev ? {
                    ...prev,
                    files: [...(prev.files || []), newFile]
                } : null);
            } catch (error) {
                console.error("Error converting file to base64", error);
                alert("Could not upload file.");
            }
             // Reset file input
            e.target.value = '';
        }
    };
    
    const handleDeleteFile = (fileName: string) => {
        setEditedNode(prev => prev ? {
            ...prev,
            files: prev.files?.filter(f => f.name !== fileName)
        } : null);
    };

    return (
        <div className="absolute top-4 right-4 z-10 bg-gray-800 rounded-lg shadow-lg p-4 w-72 text-white border border-gray-700 max-h-[calc(100vh-2rem)] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold">Edit Node</h3>
                <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl leading-none">&times;</button>
            </div>
            <div className="space-y-4">
                <div>
                    <label htmlFor="text" className="block text-sm font-medium text-gray-300">Text</label>
                    <textarea
                        id="text"
                        name="text"
                        value={editedNode.text}
                        onChange={handleChange}
                        className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2"
                        rows={3}
                    />
                </div>
                <div>
                    <label htmlFor="color" className="block text-sm font-medium text-gray-300">Color</label>
                    <input
                        type="color"
                        id="color"
                        name="color"
                        value={editedNode.color}
                        onChange={handleChange}
                        className="mt-1 block w-full h-10 bg-gray-700 border border-gray-600 rounded-md cursor-pointer p-1"
                    />
                </div>
                 <div>
                    <label htmlFor="fontSize" className="block text-sm font-medium text-gray-300">Font Size ({editedNode.fontSize}px)</label>
                    <input
                        type="range"
                        id="fontSize"
                        name="fontSize"
                        min="8"
                        max="32"
                        value={editedNode.fontSize}
                        onChange={handleChange}
                        className="mt-1 block w-full"
                    />
                </div>
                <div>
                    <label htmlFor="githubLink" className="flex items-center text-sm font-medium text-gray-300"><GithubIcon className="w-4 h-4 mr-2" /> GitHub Link</label>
                    <input
                        type="url"
                        id="githubLink"
                        name="githubLink"
                        value={editedNode.githubLink || ''}
                        onChange={handleChange}
                        placeholder="https://github.com/..."
                        className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2"
                    />
                </div>
                <div>
                    <label htmlFor="notionLink" className="flex items-center text-sm font-medium text-gray-300"><NotionIcon className="w-4 h-4 mr-2" /> Notion Link</label>
                    <input
                        type="url"
                        id="notionLink"
                        name="notionLink"
                        value={editedNode.notionLink || ''}
                        onChange={handleChange}
                        placeholder="https://notion.so/..."
                        className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2"
                    />
                </div>
                <div>
                    <span className="block text-sm font-medium text-gray-300 mb-2">Files</span>
                    <div className="space-y-2">
                        {editedNode.files?.map(file => (
                            <div key={file.name} className="flex items-center justify-between bg-gray-700 p-2 rounded-md">
                                <div className="flex items-center overflow-hidden">
                                    <FileIcon className="w-4 h-4 mr-2 flex-shrink-0" />
                                    <span className="text-sm truncate" title={file.name}>{file.name}</span>
                                </div>
                                <button onClick={() => handleDeleteFile(file.name)} className="text-red-400 hover:text-red-300 text-lg leading-none ml-2">&times;</button>
                            </div>
                        ))}
                    </div>
                     <button onClick={() => fileInputRef.current?.click()} className="mt-2 w-full text-sm py-2 px-4 border border-gray-600 rounded-md hover:bg-gray-700 transition-colors">
                        Add File
                    </button>
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                </div>
            </div>
        </div>
    );
};