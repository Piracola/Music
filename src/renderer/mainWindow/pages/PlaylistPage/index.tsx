import {
    useState,
    useMemo,
    useDeferredValue,
    useCallback,
    useEffect,
    useRef,
    type MouseEvent,
} from 'react';
import { useParams, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Heart, FolderPlus } from 'lucide-react';
import { RequestStatus } from '@common/constant';
import trackPlayer from '@renderer/mainWindow/core/trackPlayer';
import playlistManager, { useIsPlaylistStarred } from '@infra/playlist/renderer';
import { PlaylistHeader } from '../../components/ui/PlaylistHeader';
import { SongTable, type RowInteractionDetail } from '../../components/business/SongTable';
import { FavoriteButton } from '../../components/business/FavoriteButton';
import { DownloadButton } from '../../components/business/DownloadButton';
import { AddToQueueButton } from '../../components/business/AddToQueueButton';
import { SongToolbar } from '../../components/ui/SongToolbar';
import { ListFooter } from '../../components/ui/ListFooter';
import { Button } from '../../components/ui/Button';
import { showContextMenu } from '../../components/ui/ContextMenu/contextMenuManager';
import { showModal } from '../../components/ui/Modal/modalManager';
import { usePlaylistDetail } from './usePlaylistDetail';
import './index.scss';

/** 搜索时命中到这个数量就算够用 */
const SEARCH_TARGET = 20;
/** 搜索时最多自动追这么多页，避免整张歌单被一次性拉完 */
const MAX_SEARCH_PAGES = 10;

/**
 * PlaylistPage — 远程歌单详情页
 *
 * 路由: /musicsheet/:platform/:id
 * state: { sheetItem: IMusic.IPlaylistItem }
 */
export default function PlaylistPage() {
    const { platform, id } = useParams<{ platform: string; id: string }>();
    const location = useLocation();
    const { t } = useTranslation();

    // 从 route state 获取完整 item，fallback 到 URL params 构造最小对象
    const originalItem = useMemo<IMusic.IPlaylistItem>(() => {
        const stateItem = (location.state as { sheetItem?: IMusic.IPlaylistItem })?.sheetItem;
        return {
            ...stateItem,
            platform: platform ? decodeURIComponent(platform) : (stateItem?.platform ?? ''),
            id: id ? decodeURIComponent(id) : (stateItem?.id ?? ''),
            title: stateItem?.title ?? '',
        };
    }, [platform, id, location.state]);

    const {
        sheetItem: playlistItem,
        musicList,
        requestStatus,
        isEnd,
        loadMore,
        retry,
    } = usePlaylistDetail(originalItem);

    // 歌单自己没封面时用第一首歌的封面顶上：不少插件（含酷我的账号歌单）
    // 对没设过封面的歌单不给图，但曲目里带着专辑图，直接借来当歌单封面即可。
    const headerItem = useMemo<IMusic.IPlaylistItem>(() => {
        if (playlistItem.artwork) return playlistItem;
        const firstArtwork = musicList.find((item) => item.artwork)?.artwork;
        return firstArtwork ? { ...playlistItem, artwork: firstArtwork } : playlistItem;
    }, [playlistItem, musicList]);

    // ── 本地搜索 ──
    const [searchValue, setSearchValue] = useState('');
    const deferredSearch = useDeferredValue(searchValue);

    const filteredList = useMemo(() => {
        const keyword = deferredSearch.trim().toLowerCase();
        if (!keyword) return musicList;
        return musicList.filter(
            (item) =>
                item.title.toLowerCase().includes(keyword) ||
                (item.artist ?? '').toLowerCase().includes(keyword) ||
                (item.album ?? '').toLowerCase().includes(keyword),
        );
    }, [musicList, deferredSearch]);

    // ── 搜索时向后追问：命中太少就继续翻页，最多追 MAX_SEARCH_PAGES 页 ──
    const autoLoadPagesRef = useRef(0);
    useEffect(() => {
        autoLoadPagesRef.current = 0;
    }, [deferredSearch]);

    const isSearching = deferredSearch.trim().length > 0;
    useEffect(() => {
        if (!isSearching || isEnd) return;
        if (requestStatus === RequestStatus.Pending || requestStatus === RequestStatus.Error)
            return;
        if (filteredList.length >= SEARCH_TARGET) return;
        if (autoLoadPagesRef.current >= MAX_SEARCH_PAGES) return;
        autoLoadPagesRef.current += 1;
        loadMore();
    }, [isSearching, isEnd, requestStatus, filteredList.length, loadMore]);

    // ── 操作回调 ──
    const handlePlayAll = useCallback(() => {
        if (filteredList.length === 0) return;
        trackPlayer.playMusicWithReplaceQueue(filteredList);
    }, [filteredList]);

    const handleRowContextMenu = useCallback(
        ({ selectedItems }: RowInteractionDetail, e: MouseEvent) => {
            showContextMenu(
                'MusicItemMenu',
                { x: e.clientX, y: e.clientY },
                {
                    musicItems: selectedItems as IMusic.IMusicItem[],
                },
            );
        },
        [],
    );

    const handleAddToPlaylist = useCallback(() => {
        if (musicList.length === 0) return;
        showModal('AddMusicToPlaylistModal', { musicItems: musicList });
    }, [musicList]);

    // 用补过封面的 headerItem 收藏：本地歌单直接存下首曲封面，之后也有图
    const isStarred = useIsPlaylistStarred(headerItem);

    const handleToggleStar = useCallback(() => {
        if (isStarred) {
            playlistManager.unstarPlaylist(headerItem);
        } else {
            playlistManager.starPlaylist(headerItem);
        }
    }, [isStarred, headerItem]);

    return (
        <div className="p-sheet">
            <PlaylistHeader playlist={headerItem} />

            <div className="p-sheet__toolbar">
                <SongToolbar
                    searchPlaceholder={t('playlist.sheet_search_placeholder')}
                    searchValue={searchValue}
                    onSearchChange={setSearchValue}
                    onPlayAll={handlePlayAll}
                    disabled={musicList.length === 0}
                >
                    <AddToQueueButton musicItems={filteredList} />
                    <Button
                        variant="secondary"
                        size="md"
                        icon={<FolderPlus size={16} />}
                        onClick={handleAddToPlaylist}
                    >
                        {t('playlist.add_to_sheet_menu')}
                    </Button>
                    <Button
                        className="always-enabled"
                        variant="secondary"
                        size="md"
                        icon={
                            <Heart
                                size={16}
                                color={isStarred ? 'var(--color-favorite)' : 'currentColor'}
                                fill={isStarred ? 'var(--color-favorite)' : 'none'}
                            />
                        }
                        onClick={handleToggleStar}
                    >
                        {isStarred ? t('playlist.unstar') : t('playlist.star')}
                    </Button>
                </SongToolbar>
            </div>

            <SongTable
                data={filteredList}
                requestStatus={musicList.length > 0 ? RequestStatus.Done : requestStatus}
                onRetry={retry}
                enableLoadMore={!isSearching && !isEnd && musicList.length > 0}
                loadMoreStatus={requestStatus}
                onLoadMore={loadMore}
                onLoadMoreRetry={retry}
                enableSelection
                statusColumn={(item) => (
                    <>
                        <FavoriteButton musicItem={item} size="sm" />
                        <DownloadButton musicItem={item} size="sm" />
                    </>
                )}
                onRowContextMenu={handleRowContextMenu}
            />

            {isEnd && musicList.length > 0 && <ListFooter status={RequestStatus.Done} />}
        </div>
    );
}
