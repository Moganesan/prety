"use client";
import * as ContextMenu from "@radix-ui/react-context-menu";
import { Copy, Download, File, Folder, Pencil, Trash2, Plus } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "@/app/components/ui/confirmation-dialog";

export function FileExplorerContextMenu({
  children,
  onRename,
  onDelete,
  onDuplicate,
  onDownload,
  onOpen,
  onOpenInSplit,
  onCopyFilePath,
  onCopyLink,
  onAddFile,
  onAddFolder,
  isDark,
  isFolder = false,
  itemName,
  itemPath,
}: {
  children: React.ReactNode;
  onRename?: () => void;
  onDelete?: () => void;
  onDuplicate?: () => void;
  onDownload?: () => void;
  onOpen?: () => void;
  onOpenInSplit?: () => void;
  onCopyFilePath?: () => void;
  onCopyLink?: () => void;
  onAddFile?: () => void;
  onAddFolder?: () => void;
  isDark?: boolean;
  isFolder?: boolean;
  itemName?: string;
  itemPath?: string;
}) {
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);

  const handleDeleteClick = () => {
    setShowDeleteConfirmation(true);
  };

  const handleConfirmDelete = () => {
    if (onDelete) {
      onDelete();
    }
  };

  const getDeleteMessage = () => {
    const name = itemName || "this item";
    if (isFolder) {
      return `Are you sure you want to delete the folder "${name}"? This will also delete all files and subfolders inside it. This cannot be undone.`;
    } else {
      return `Are you sure you want to delete "${name}"? This cannot be undone.`;
    }
  };

  const getDeleteTitle = () => {
    return isFolder ? "Delete folder?" : "Delete file?";
  };

  const getConfirmText = () => {
    return isFolder ? "Yes, delete folder" : "Yes, delete file";
  };

  return (
    <>
      <ContextMenu.Root>
        <ContextMenu.Trigger asChild>{children}</ContextMenu.Trigger>
        <ContextMenu.Portal>
          <ContextMenu.Content
            className={`z-40 min-w-[200px] rounded-sm p-2 font-light shadow-lg border ${
              isDark
                ? "bg-neutral-900 text-gray-300 border-neutral-700"
                : "bg-white text-black border-gray-200"
            }`}
          >
            {isFolder && (
              <>
                <ContextMenu.Item
                  onSelect={onAddFile}
                  className="px-2 py-1.5 rounded hover:bg-neutral-800 hover:text-white flex items-center gap-2 cursor-pointer outline-none focus:outline-none focus:ring-0"
                >
                  <Plus size={16} /> Add File
                </ContextMenu.Item>
                <ContextMenu.Item
                  onSelect={onAddFolder}
                  className="px-2 py-1.5 rounded hover:bg-neutral-800 hover:text-white flex items-center gap-2 cursor-pointer outline-none focus:outline-none focus:ring-0"
                >
                  <Folder size={16} /> Add Folder
                </ContextMenu.Item>
                <ContextMenu.Separator className="my-1" />
              </>
            )}
            <ContextMenu.Item
              onSelect={onRename}
              className="px-2 py-1.5 rounded hover:bg-neutral-800 hover:text-white flex items-center gap-2 cursor-pointer outline-none focus:outline-none focus:ring-0"
            >
              <Pencil size={16} /> Rename
            </ContextMenu.Item>
            {!isFolder && (
              <ContextMenu.Item
                onSelect={onOpen}
                className="px-2 py-1.5 rounded hover:bg-neutral-800 hover:text-white flex items-center gap-2 cursor-pointer outline-none focus:outline-none focus:ring-0"
              >
                <File size={16} /> Open
              </ContextMenu.Item>
            )}
            <ContextMenu.Item
              onSelect={onOpenInSplit}
              className="px-2 py-1.5 rounded hover:bg-neutral-800 hover:text-white flex items-center gap-2 cursor-pointer outline-none focus:outline-none focus:ring-0"
            >
              <Folder size={16} /> Open in split
            </ContextMenu.Item>
            <ContextMenu.Separator className="my-1" />
            <ContextMenu.Item
              onSelect={onCopyFilePath}
              className="px-2 py-1.5 rounded hover:bg-neutral-800 hover:text-white flex items-center gap-2 cursor-pointer outline-none focus:outline-none focus:ring-0"
            >
              <Copy size={16} /> Copy file path
            </ContextMenu.Item>
            <ContextMenu.Item
              onSelect={onCopyLink}
              className="px-2 py-1.5 rounded hover:bg-neutral-800 hover:text-white flex items-center gap-2 cursor-pointer outline-none focus:outline-none focus:ring-0"
            >
              <Copy size={16} /> Copy link
            </ContextMenu.Item>
            {!isFolder && (
              <ContextMenu.Item
                onSelect={onDuplicate}
                className="px-2 py-1.5 rounded hover:bg-neutral-800 hover:text-white flex items-center gap-2 cursor-pointer outline-none focus:outline-none focus:ring-0"
              >
                <File size={16} /> Duplicate file
              </ContextMenu.Item>
            )}
            <ContextMenu.Item
              onSelect={onDownload}
              className="px-2 py-1.5 rounded hover:bg-neutral-800 hover:text-white flex items-center gap-2 cursor-pointer outline-none focus:outline-none focus:ring-0"
            >
              <Download size={16} /> Download
            </ContextMenu.Item>
            {/* <ContextMenu.Separator className="my-1 border-t border-gray-300" /> */}
            <ContextMenu.Item
              onSelect={handleDeleteClick}
              className="px-2 py-1.5 rounded hover:bg-neutral-800 hover:text-red-400 text-red-400 flex items-center gap-2 cursor-pointer outline-none focus:outline-none focus:ring-0"
            >
              <Trash2 size={16} /> Delete
            </ContextMenu.Item>
          </ContextMenu.Content>
        </ContextMenu.Portal>
      </ContextMenu.Root>

      <ConfirmationDialog
        open={showDeleteConfirmation}
        onOpenChange={setShowDeleteConfirmation}
        onConfirm={handleConfirmDelete}
        title={getDeleteTitle()}
        description={getDeleteMessage()}
        confirmText={getConfirmText()}
        cancelText="Cancel"
        variant="destructive"
      />
    </>
  );
}
