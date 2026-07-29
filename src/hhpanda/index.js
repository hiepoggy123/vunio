import cheerio from 'cheerio-without-node-native';

const BASE_URL = "https://hhpanda.st";
const TMDB_API_KEY = "1865f43a0549ca50d341dd9ab8b29f49";
const HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Referer": `${BASE_URL}/`,
    "X-Requested-With": "XMLHttpRequest"
};

export async function getStreams(tmdbId, mediaType, season, episode) {
    try {
        // 1. Get title from TMDB
        const tmdbUrl = `https://api.themoviedb.org/3/${mediaType}/${tmdbId}?api_key=${TMDB_API_KEY}&language=vi-VN`;
        const mediaInfo = await (await fetch(tmdbUrl)).json();
        const title = mediaInfo.title || mediaInfo.name;
        const releaseYear = (mediaInfo.release_date || mediaInfo.first_air_date || "").substring(0, 4);

        if (!title) return [];

        // 2. Search HHPanda
        const searchUrl = `${BASE_URL}/api/film/search?q=${encodeURIComponent(title)}&limit=20`;
        const searchResp = await (await fetch(searchUrl, { headers: { ...HEADERS, "X-Requested-With": undefined } })).json();
        
        let itemSlug = null;
        if (searchResp && searchResp.length > 0) {
            const matched = searchResp.find(x => x.year === releaseYear) || searchResp[0];
            itemSlug = matched.slug;
        }
        
        if (!itemSlug) return [];

        // 3. Load anime page and find post_id
        const detailUrl = `${BASE_URL}/phim/${itemSlug}`;
        const detailPage = await (await fetch(detailUrl, { headers: { ...HEADERS, "X-Requested-With": undefined } })).text();
        const $ = cheerio.load(detailPage);
        
        let postId = "";
        const idMatch = detailPage.match(/id="halim-player-wrapper"\s+data-post_id="(\d+)"/);
        if (idMatch && idMatch[1]) {
            postId = idMatch[1];
        } else {
            postId = $("input[name='halim-post-id']").val();
        }

        if (!postId) return [];

        // 4. Handle Episodes
        let chapterSt = "Full";
        const hasEpisodes = $(".halim-list-eps").length > 0 || (mediaType === "tv" || episode > 1);
        if (hasEpisodes) {
            chapterSt = `tap-${episode}`;
            if (episode < 10) {
                const epLink = $(`a[data-chapter='tap-${episode}']`).length > 0 ? `tap-${episode}` : 
                               ($(`a[data-chapter='tap-0${episode}']`).length > 0 ? `tap-0${episode}` : `tap-${episode}`);
                chapterSt = epLink;
            }
        }

        const streams = [];
        const servers = ["vip4k", "vip4kv2", "tiktik", "pro"];

        for (const sv of servers) {
            try {
                const playerUrl = `${BASE_URL}/player/player.php?action=dox_ajax_player&post_id=${postId}&chapter_st=${chapterSt}&type=${sv}&sv=1`;
                const playerHtml = await (await fetch(playerUrl, { headers: HEADERS })).text();
                
                const match = playerHtml.match(/src="([^"]+)"/);
                if (match && match[1]) {
                    streams.push({
                        name: "HHPanda",
                        title: `HHPanda (${sv})`,
                        url: match[1],
                        quality: "Unknown",
                        headers: { "Referer": "https://streamfree.vip/", "Origin": "https://streamfree.vip" }
                    });
                }
            } catch (e) {}
        }
        
        return streams;
    } catch (e) {
        console.error("[HHPanda]", e);
        return [];
    }
}
