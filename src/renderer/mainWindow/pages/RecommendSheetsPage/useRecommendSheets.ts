import { useState, useRef, useCallback, useEffect } from 'react';
import { RequestStatus } from '@common/constant';
import pluginManager from '@infra/pluginManager/renderer';

/** 零曲目歌单被剔掉后单次最多往后追这么多页，防止插件一直返回「还有下一页但没东西」 */
const MAX_SKIP_PAGES = 10;

/**
 * useRecommendSheets — 获取推荐歌单列表 hook
 *
 * 支持分页加载。当 tag 变更时，自动重置并加载首页。
 * 歌曲数为 0 的歌单不展示（点进去是空列表），因此一页被筛空时会自动往后翻。
 */
export function useRecommendSheets(pluginHash: string, tag: IMedia.IUnique | null) {
    const [sheets, setSheets] = useState<IMusic.IMusicSheetItem[]>([]);
    const [requestStatus, setRequestStatus] = useState<RequestStatus>(RequestStatus.Idle);
    const [isEnd, setIsEnd] = useState(false);

    const pageRef = useRef(1);
    const pendingRef = useRef(false);
    const tagIdRef = useRef<string>('');

    const fetchPage = useCallback(
        async (fetchTag: IMedia.IUnique, page: number, isFirstPage: boolean) => {
            if (pendingRef.current) return;
            pendingRef.current = true;
            setRequestStatus(RequestStatus.Pending);

            try {
                let currentPage = page;
                let collected: IMusic.IMusicSheetItem[] = [];
                let ended = true;

                for (let skipped = 0; ; skipped += 1) {
                    const result = await pluginManager.callPluginMethod({
                        hash: pluginHash,
                        method: 'getRecommendSheetsByTag',
                        args: [fetchTag, currentPage],
                    });

                    // 检查 tag 是否已经变化
                    if (tagIdRef.current !== fetchTag.id) return;

                    collected = [
                        ...collected,
                        ...((result?.data ?? []) as IMusic.IMusicSheetItem[]).filter(
                            (item) => item.worksNum !== 0,
                        ),
                    ];
                    ended = result?.isEnd ?? true;

                    if (collected.length > 0 || ended || skipped >= MAX_SKIP_PAGES) break;
                    currentPage += 1;
                }

                setSheets((prev) => (isFirstPage ? collected : [...prev, ...collected]));
                setIsEnd(ended);
                setRequestStatus(RequestStatus.Done);
                pageRef.current = currentPage;
            } catch {
                if (tagIdRef.current !== fetchTag.id) return;
                setRequestStatus(RequestStatus.Error);
            } finally {
                pendingRef.current = false;
            }
        },
        [pluginHash],
    );

    // tag 变化时重置并加载首页
    useEffect(() => {
        if (!tag) return;
        tagIdRef.current = tag.id;
        pendingRef.current = false;
        setSheets([]);
        setIsEnd(false);
        pageRef.current = 1;
        fetchPage(tag, 1, true);
    }, [tag?.id, pluginHash]);

    const loadMore = useCallback(() => {
        if (!tag || isEnd || pendingRef.current) return;
        fetchPage(tag, pageRef.current + 1, false);
    }, [tag, isEnd, fetchPage]);

    const retry = useCallback(() => {
        if (!tag) return;
        const isFirstPage = pageRef.current <= 1 && sheets.length === 0;
        fetchPage(tag, isFirstPage ? 1 : pageRef.current + 1, isFirstPage);
    }, [tag, sheets.length, fetchPage]);

    return { sheets, requestStatus, isEnd, loadMore, retry };
}
