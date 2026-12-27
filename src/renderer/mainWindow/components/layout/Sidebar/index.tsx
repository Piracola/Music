// ============================================================================
// Sidebar — 侧边栏
// ============================================================================

import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Clock,
    Flame,
    Trophy,
    HardDrive,
    Download,
    Plus,
    Blocks,
    Palette,
    Settings,
    FlaskConical,
    PictureInPicture2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router';
import { usePlaylistList, useStarredPlaylists } from '@infra/playlist/renderer';
import { setPlaylistOrder, setStarredOrder } from '@infra/playlist/renderer/playlistOrder';
import { DEFAULT_FAVORITE_PLAYLIST_ID } from '@infra/playlist/common/constant';
import { compositeKey } from '@common/mediaKey';
import { cn } from '@common/cn';
import systemUtil from '@infra/systemUtil/renderer';
import { showModal } from '../../ui/Modal/modalManager';
import { showToast } from '../../ui/Toast';
import { RoutePaths } from '../../../routes';
import type { RoutePath } from '../../../routes';
import LocalPlaylistNavItem from './LocalPlaylistNavItem';
import StarredPlaylistNavItem from './StarredPlaylistNavItem';
import SortableGroup from './SortableGroup';
import './index.scss';

// 底部工具按钮: icon + route + i18n key
const FOOTER_TOOLS: { key: RoutePath; icon: LucideIcon; titleKey: string }[] = [
    { key: RoutePaths.PluginManager, icon: Blocks, titleKey: 'plugin.plugin_management' },
    { key: RoutePaths.Theme, icon: Palette, titleKey: 'theme.title' },
    { key: RoutePaths.Setting, icon: Settings, titleKey: 'settings.title' },
];

/** macOS 左上角是原生红绿灯，Logo 右移让位（全屏时除外） */
const IS_MAC = window.globalContext.platform === 'darwin';

export default function Sidebar() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();
    const playlists = usePlaylistList();
    const starredPlaylists = useStarredPlaylists();

    /** 当前路径的第一段，用于匹配静态导航项高亮 */
    const activeSegment = location.pathname.split('/')[1] ?? '';

    const handleCreatePlaylist = useCallback(() => {
        showModal('CreatePlaylistModal');
    }, []);

    // ── 歌单拖动排序：组内排序，「我喜欢」固定在最前不参与 ──
    const playlistIds = useMemo(
        () => playlists.filter((p) => p.id !== DEFAULT_FAVORITE_PLAYLIST_ID).map((p) => p.id),
        [playlists],
    );
    // 保存失败时顺序已恢复，提示一下免得以为没拖成
    const reportReorder = useCallback(
        (saved: boolean) => {
            if (!saved) showToast(t('playlist.reorder_error'), { type: 'error' });
        },
        [t],
    );
    const handlePlaylistReorder = useCallback(
        (ids: string[]) => {
            void setPlaylistOrder(ids).then(reportReorder);
        },
        [reportReorder],
    );
    const starredIds = useMemo(
        () => starredPlaylists.map((item) => compositeKey(item.platform, item.id)),
        [starredPlaylists],
    );
    const handleStarredReorder = useCallback(
        (ids: string[]) => {
            void setStarredOrder(ids).then(reportReorder);
        },
        [reportReorder],
    );

    return (
        <aside className="l-sidebar">
            {/* ── 品牌名 ── */}
            <div className={cn('l-sidebar__brand', IS_MAC && 'l-sidebar__brand--mac')}>
                MusicFree
            </div>

            {/* ── 导航列表 ── */}
            <nav className="l-sidebar__nav" aria-label={t('app.nav_main')}>
                {/* 在线 */}
                <div className="l-sidebar__group">
                    <div className="l-sidebar__group-title">{t('app.nav_online')}</div>
                    <NavItem
                        route={RoutePaths.Toplist}
                        icon={Trophy}
                        text={t('toplist.title')}
                        activeSegment={activeSegment}
                        navigate={navigate}
                    />
                    <NavItem
                        route={RoutePaths.RecommendPlaylists}
                        icon={Flame}
                        text={t('playlist.recommend')}
                        activeSegment={activeSegment}
                        navigate={navigate}
                    />
                </div>
                {/* 本地 */}
                <div className="l-sidebar__group">
                    <div className="l-sidebar__group-title">{t('app.nav_local')}</div>
                    <NavItem
                        route={RoutePaths.LocalMusic}
                        icon={HardDrive}
                        text={t('local_music.title')}
                        activeSegment={activeSegment}
                        navigate={navigate}
                    />
                    <NavItem
                        route={RoutePaths.Download}
                        icon={Download}
                        text={t('download.title')}
                        activeSegment={activeSegment}
                        navigate={navigate}
                    />
                    <NavItem
                        route={RoutePaths.RecentlyPlayed}
                        icon={Clock}
                        text={t('history.title')}
                        activeSegment={activeSegment}
                        navigate={navigate}
                    />
                </div>

                {/* ── 创建的歌单 ── */}
                <SortableGroup
                    className="l-sidebar__group"
                    ids={playlistIds}
                    onReorder={handlePlaylistReorder}
                >
                    <div className="l-sidebar__group-header">
                        <div className="l-sidebar__group-title">{t('playlist.created_sheets')}</div>
                        <div className="l-sidebar__group-actions">
                            <button
                                className="l-sidebar__group-action"
                                type="button"
                                title={t('playlist.create_sheet')}
                                onClick={handleCreatePlaylist}
                            >
                                <Plus size={14} />
                            </button>
                        </div>
                    </div>
                    {playlists.length > 0 ? (
                        playlists.map((playlist) => (
                            <LocalPlaylistNavItem
                                key={playlist.id}
                                sheet={playlist}
                                pathname={location.pathname}
                                navigate={navigate}
                            />
                        ))
                    ) : (
                        <div className="l-sidebar__placeholder">{t('playlist.no_sheets')}</div>
                    )}
                </SortableGroup>

                {/* ── 收藏的歌单 ── */}
                <SortableGroup
                    className="l-sidebar__group"
                    ids={starredIds}
                    onReorder={handleStarredReorder}
                >
                    <div className="l-sidebar__group-title">{t('playlist.starred_sheets')}</div>
                    {starredPlaylists.length > 0 ? (
                        starredPlaylists.map((item) => (
                            <StarredPlaylistNavItem
                                key={`${item.platform}\0${item.id}`}
                                sortableId={compositeKey(item.platform, item.id)}
                                item={item}
                                pathname={location.pathname}
                                navigate={navigate}
                            />
                        ))
                    ) : (
                        <div className="l-sidebar__placeholder">{t('playlist.no_starred')}</div>
                    )}
                </SortableGroup>
            </nav>

            {/* ── 底部工具栏 ── */}
            <div className="l-sidebar__footer">
                {FOOTER_TOOLS.map((tool) => (
                    <button
                        key={tool.key}
                        className={`l-sidebar__tool-btn${
                            activeSegment === tool.key ? ' is-active' : ''
                        }`}
                        type="button"
                        title={t(tool.titleKey)}
                        onClick={() => navigate(`/${tool.key}`)}
                    >
                        <tool.icon size={16} />
                    </button>
                ))}

                <button
                    className="l-sidebar__tool-btn"
                    type="button"
                    title={t('app.minimode')}
                    onClick={() => systemUtil.enterMinimode()}
                >
                    <PictureInPicture2 size={16} />
                </button>

                {/* 开发模式：组件展示入口 */}
                {__DEV__ && (
                    <button
                        className={`l-sidebar__tool-btn l-sidebar__tool-btn--dev${
                            activeSegment === RoutePaths.ComponentShowcase.split('/')[0]
                                ? ' is-active'
                                : ''
                        }`}
                        type="button"
                        title={t('app.component_showcase')}
                        onClick={() => navigate(`/${RoutePaths.ComponentShowcase}`)}
                    >
                        <FlaskConical size={16} />
                    </button>
                )}
            </div>
        </aside>
    );
}

/** Inline nav item — avoids map overhead for static items */
function NavItem({
    route,
    icon: Icon,
    text,
    activeSegment,
    navigate,
}: {
    route: RoutePath;
    icon: LucideIcon;
    text: string;
    activeSegment: string;
    navigate: (to: string) => void;
}) {
    return (
        <button
            className={`l-sidebar__nav-item${activeSegment === route ? ' is-active' : ''}`}
            type="button"
            // 已在本页时不再导航：同路径再压一条记录会丢掉页面存在路由 state 里的选择（如排行榜的插件）
            onClick={() => activeSegment !== route && navigate(`/${route}`)}
        >
            <Icon size={16} className="l-sidebar__nav-icon" />
            <span className="l-sidebar__nav-label">{text}</span>
        </button>
    );
}
