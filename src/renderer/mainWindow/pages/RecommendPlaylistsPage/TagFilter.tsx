import { useState, useRef, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import { cn } from '@common/cn';
import { Chip } from '../../components/ui/Chip';

/** 默认标签（所有插件通用） */
const DEFAULT_TAG: IMedia.IUnique = { id: '', title: '' };

/** 空 id 就是固定在最前的默认标签，插件自己给了也不重复列 */
function withoutDefault(tags: IMedia.IUnique[] | undefined) {
    return (tags ?? []).filter((tag) => tag.id !== DEFAULT_TAG.id);
}

export interface TagFilterProps {
    /** 标签数据 */
    tags: IPlugin.IGetRecommendPlaylistTagsResult | null;
    /** 当前选中的标签 */
    selectedTag: IMedia.IUnique;
    /** 选中标签变更回调 */
    onTagChange: (tag: IMedia.IUnique) => void;
    /** 概览模式：顶行只留「更多标签」，标签不占首屏 */
    moreOnly?: boolean;
}

/**
 * TagFilter — 标签筛选栏
 *
 * 顶行：默认标签 + pinned 标签 + 「全部」（带下拉箭头，选中的标签不在前面时显示它的名字）
 * 下拉面板：按分组展示全部标签
 * moreOnly：顶行只留一个「更多标签」，其余标签全在面板里
 */
export function TagFilter({ tags, selectedTag, onTagChange, moreOnly = false }: TagFilterProps) {
    const { t } = useTranslation();
    const [panelOpen, setPanelOpen] = useState(false);
    const panelRef = useRef<HTMLDivElement>(null);

    // 点击外部关闭面板
    useEffect(() => {
        if (!panelOpen) return;

        const handleMouseDown = (e: MouseEvent) => {
            if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
                setPanelOpen(false);
            }
        };
        document.addEventListener('mousedown', handleMouseDown);
        return () => document.removeEventListener('mousedown', handleMouseDown);
    }, [panelOpen]);

    const togglePanel = useCallback(() => {
        setPanelOpen((prev) => !prev);
    }, []);

    const handlePanelTagClick = useCallback(
        (tag: IMedia.IUnique) => {
            onTagChange(tag);
            setPanelOpen(false);
        },
        [onTagChange],
    );

    const pinnedTags = withoutDefault(tags?.pinned);
    const groupedTags = tags?.data ?? [];
    const hasDropdown = groupedTags.length > 0;
    // 选中的标签只在下拉面板里：由「全部」那个标签代为显示
    const isPickedFromPanel =
        selectedTag.id !== DEFAULT_TAG.id && !pinnedTags.some((tag) => tag.id === selectedTag.id);
    const chevron = hasDropdown ? (
        <ChevronDown
            size={14}
            className={cn('p-recommend-sheets__tag-filter-chevron', panelOpen && 'is-open')}
        />
    ) : undefined;

    return (
        <div className="p-recommend-sheets__tag-filter" ref={panelRef}>
            {/* 标签行 */}
            <div className="p-recommend-sheets__tag-filter-row">
                {moreOnly && hasDropdown ? (
                    <Chip
                        label={t('playlist.more_tags')}
                        active={panelOpen}
                        onClick={togglePanel}
                        suffix={chevron}
                    />
                ) : (
                    <Chip
                        label={t('playlist.default_tag')}
                        active={selectedTag.id === DEFAULT_TAG.id}
                        onClick={() => onTagChange(DEFAULT_TAG)}
                    />
                )}
                {pinnedTags.map((tag) => (
                    <Chip
                        key={tag.id}
                        label={tag.title}
                        active={selectedTag.id === tag.id}
                        onClick={() => onTagChange(tag)}
                    />
                ))}
                {!moreOnly && hasDropdown && (
                    <Chip
                        label={(isPickedFromPanel && selectedTag.title) || t('playlist.all_tags')}
                        active={isPickedFromPanel || panelOpen}
                        onClick={togglePanel}
                        aria-expanded={panelOpen}
                        suffix={chevron}
                    />
                )}
            </div>

            {/* 下拉面板 */}
            {panelOpen && groupedTags.length > 0 && (
                <div className="p-recommend-sheets__tag-filter-panel">
                    {groupedTags.map((group, idx) => (
                        <div className="p-recommend-sheets__tag-filter-panel-group" key={idx}>
                            {group.title && (
                                <div className="p-recommend-sheets__tag-filter-group-title">
                                    {group.title}
                                </div>
                            )}
                            <div className="p-recommend-sheets__tag-filter-group-tags">
                                {withoutDefault(group.data).map((tag) => (
                                    <Chip
                                        key={tag.id}
                                        label={tag.title}
                                        active={selectedTag.id === tag.id}
                                        onClick={() => handlePanelTagClick(tag)}
                                    />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export { DEFAULT_TAG };
