# Media Management Feature

**Version:** 1.0
**Last Updated:** October 27, 2025
**Related Phase:** [Phase 2: Core Features](../phases/phase-2-core-features.md)

---

## Overview

Media management provides a comprehensive library for organizing, previewing, and managing imported video files. The media library serves as the central hub for all project assets.

## Related Documents

- [MASTER-PRD](../MASTER-PRD.md)
- [Phase 1: MVP](../phases/phase-1-mvp.md)
- [Phase 2: Core Features](../phases/phase-2-core-features.md)
- [Data Models](../technical/data-models.md)

---

## Features

### 1. Multi-format Import

**Acceptance Criteria:**
- ✓ MP4, MOV, WebM supported
- ✓ Drag & drop multiple files
- ✓ File picker with multi-select
- ✓ Format validation
- ✓ Progress indicator for large files

### 2. Media Library Panel

**Acceptance Criteria:**
- ✓ Grid and list view modes
- ✓ Thumbnail previews
- ✓ Search and filter
- ✓ Sort by name, date, duration
- ✓ Delete from library

### 3. Metadata Display

**Acceptance Criteria:**
- ✓ Duration (MM:SS)
- ✓ Resolution (1920x1080)
- ✓ File size (MB)
- ✓ Format type
- ✓ Codec information

---

## Implementation

```javascript
const MediaLibrary = () => {
  const [mediaItems, setMediaItems] = useState([]);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('name');

  const handleDrop = async (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    await importFiles(files);
  };

  const importFiles = async (files) => {
    for (const file of files) {
      if (!isVideoFile(file)) continue;
      
      const metadata = await extractMetadata(file);
      const thumbnail = await generateThumbnail(file);
      
      const mediaItem = {
        id: generateId(),
        name: file.name,
        filePath: file.path,
        size: file.size,
        duration: metadata.duration,
        resolution: metadata.resolution,
        format: metadata.format,
        thumbnail: thumbnail,
        dateAdded: new Date()
      };
      
      setMediaItems(prev => [...prev, mediaItem]);
    }
  };

  const filteredItems = mediaItems
    .filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'date') return b.dateAdded - a.dateAdded;
      if (sortBy === 'duration') return b.duration - a.duration;
      return 0;
    });

  return (
    <div className="media-library">
      <div className="toolbar">
        <input
          type="search"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="name">Name</option>
          <option value="date">Date Added</option>
          <option value="duration">Duration</option>
        </select>
        <button onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}>
          {viewMode === 'grid' ? 'List' : 'Grid'}
        </button>
      </div>

      <div 
        className={`media-grid ${viewMode}`}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
      >
        {filteredItems.map(item => (
          <MediaItem key={item.id} item={item} viewMode={viewMode} />
        ))}
      </div>
    </div>
  );
};
```

---

## Testing Checklist

- [ ] Drag & drop MP4 files
- [ ] Drag & drop MOV files
- [ ] Drag & drop WebM files
- [ ] Multiple file import
- [ ] File picker works
- [ ] Thumbnails generate correctly
- [ ] Metadata displays accurately
- [ ] Search filters items
- [ ] Sort by name works
- [ ] Sort by date works
- [ ] Grid view displays
- [ ] List view displays
- [ ] Delete from library works

---

**Related Documentation:**
- [Data Models](../technical/data-models.md)
- [User Stories](../reference/user-stories.md)
