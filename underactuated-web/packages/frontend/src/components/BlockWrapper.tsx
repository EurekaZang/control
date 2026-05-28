import { useState } from 'react';
import type { ReactNode } from 'react';
import NoteIndicator from './NoteIndicator';
import NoteEditor from './NoteEditor';
import { useNotesContext } from '../NotesContext';

interface BlockWrapperProps {
  chapterId: string;
  sectionId: string;
  blockIndex: number;
  children: ReactNode;
}

export default function BlockWrapper({ chapterId, sectionId, blockIndex, children }: BlockWrapperProps) {
  const { getNote } = useNotesContext();
  const note = getNote(chapterId, sectionId, blockIndex);
  const [isEditing, setIsEditing] = useState(false);

  const shouldRenderEditor = !!note || isEditing;

  return (
    <div className="block-wrapper">
      <div className="block-wrapper__content">
        {children}
      </div>
      <NoteIndicator
        chapterId={chapterId}
        sectionId={sectionId}
        blockIndex={blockIndex}
        onEdit={() => setIsEditing((v) => !v)}
      />
      {shouldRenderEditor && (
        <NoteEditor
          chapterId={chapterId}
          sectionId={sectionId}
          blockIndex={blockIndex}
          isEditing={isEditing}
          setIsEditing={setIsEditing}
        />
      )}
    </div>
  );
}
