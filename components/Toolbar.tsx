import React, { useRef } from 'react';
import { PlusIcon, LinkIcon, ViewIcon, EditIcon, SaveIcon, PngIcon, UploadIcon, BackIcon } from './icons';

interface ToolbarProps {
    onAddNode: () => void;
    onExportPng: () => void;
    onExportJson: () => void;
    onImportJson: (event: React.ChangeEvent<HTMLInputElement>) => void;
    isEditMode: boolean;
    setIsEditMode: (isEdit: boolean) => void;
    onStartLinking: () => void;
    onGoBack: () => void;
    mapHistory: string[];
}

const Tooltip: React.FC<{ text: string; children: React.ReactNode }> = ({ text, children }) => (
    <div className="relative group flex items-center">
        {children}
        <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-max bg-gray-700 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            {text}
        </div>
    </div>
);

export const Toolbar: React.FC<ToolbarProps> = ({ onAddNode, onExportPng, onExportJson, onImportJson, isEditMode, setIsEditMode, onStartLinking, onGoBack, mapHistory }) => {
    const importRef = useRef<HTMLInputElement>(null);

    return (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 bg-gray-800 bg-opacity-80 backdrop-blur-sm rounded-lg shadow-lg p-2 flex items-center space-x-2 border border-gray-700">
            {mapHistory.length > 1 && (
                <>
                    <Tooltip text="Go Back">
                        <button onClick={onGoBack} className="p-2 rounded-md hover:bg-gray-700 transition-colors">
                            <BackIcon className="w-5 h-5" />
                        </button>
                    </Tooltip>
                    <div className="w-px h-6 bg-gray-600"></div>
                </>
            )}
            {isEditMode && (
                <>
                    <Tooltip text="Add Node">
                        <button onClick={onAddNode} className="p-2 rounded-md hover:bg-gray-700 transition-colors">
                            <PlusIcon className="w-5 h-5" />
                        </button>
                    </Tooltip>
                    <Tooltip text="Link Nodes">
                        <button onClick={onStartLinking} className="p-2 rounded-md hover:bg-gray-700 transition-colors">
                            <LinkIcon className="w-5 h-5" />
                        </button>
                    </Tooltip>
                    <div className="w-px h-6 bg-gray-600"></div>
                </>
            )}
            <Tooltip text="Export as PNG">
                <button onClick={onExportPng} className="p-2 rounded-md hover:bg-gray-700 transition-colors">
                    <PngIcon className="w-5 h-5" />
                </button>
            </Tooltip>
            <Tooltip text="Export as JSON">
                <button onClick={onExportJson} className="p-2 rounded-md hover:bg-gray-700 transition-colors">
                    <SaveIcon className="w-5 h-5" />
                </button>
            </Tooltip>
            <Tooltip text="Import JSON">
                <button onClick={() => importRef.current?.click()} className="p-2 rounded-md hover:bg-gray-700 transition-colors">
                    <UploadIcon className="w-5 h-5" />
                    <input type="file" accept=".json" ref={importRef} onChange={onImportJson} className="hidden" />
                </button>
            </Tooltip>
             <div className="w-px h-6 bg-gray-600"></div>
            <Tooltip text={isEditMode ? "Switch to View Mode" : "Switch to Edit Mode"}>
                <button onClick={() => setIsEditMode(!isEditMode)} className="p-2 rounded-md hover:bg-gray-700 transition-colors">
                    {isEditMode ? <ViewIcon className="w-5 h-5" /> : <EditIcon className="w-5 h-5" />}
                </button>
            </Tooltip>
        </div>
    );
};