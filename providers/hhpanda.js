/**
 * hhpanda - Built from src/hhpanda/
 * Generated: 2026-07-29T16:00:54.872Z
 */
var __create = Object.create;
var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = (value) => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = (value) => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};

// ../phisher-nuvio-providers-main/phisher-nuvio-providers-main/src/hhpanda/index.js
var hhpanda_exports = {};
__export(hhpanda_exports, {
  getStreams: () => getStreams
});
module.exports = __toCommonJS(hhpanda_exports);
var import_cheerio_without_node_native = __toESM(require("cheerio-without-node-native"));
var BASE_URL = "https://hhpanda.st";
var TMDB_API_KEY = "1865f43a0549ca50d341dd9ab8b29f49";
var HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Referer": `${BASE_URL}/`,
  "X-Requested-With": "XMLHttpRequest"
};
function getStreams(tmdbId, mediaType, season, episode) {
  return __async(this, null, function* () {
    try {
      const tmdbUrl = `https://api.themoviedb.org/3/${mediaType}/${tmdbId}?api_key=${TMDB_API_KEY}&language=vi-VN`;
      const mediaInfo = yield (yield fetch(tmdbUrl)).json();
      const title = mediaInfo.title || mediaInfo.name;
      const releaseYear = (mediaInfo.release_date || mediaInfo.first_air_date || "").substring(0, 4);
      if (!title)
        return [];
      const searchUrl = `${BASE_URL}/?s=${encodeURIComponent(title)}`;
      console.log("[HHPanda] Searching:", searchUrl);
      const searchHtml = yield (yield fetch(searchUrl, { headers: HEADERS })).text();
      const searchDoc = import_cheerio_without_node_native.default.load(searchHtml);
      let detailUrl = null;
      const firstLink = searchDoc("article a[href^='https://hhpanda.st/'], .item a[href^='https://hhpanda.st/'], .halim-box a[href^='https://hhpanda.st/']").first();
      if (firstLink.length > 0) {
        const href = firstLink.attr("href");
        console.log("[HHPanda] Found link:", href);
        if (href && href !== "https://hhpanda.st/") {
          detailUrl = href;
        }
      }
      if (!detailUrl)
        return [];
      const detailPage = yield (yield fetch(detailUrl, { headers: __spreadProps(__spreadValues({}, HEADERS), { "X-Requested-With": void 0 }) })).text();
      const $ = import_cheerio_without_node_native.default.load(detailPage);
      let postId = "";
      const idMatch = detailPage.match(/var\s+DoPostInfo\s*=\s*\{[^}]*id:\s*(\d+)/);
      if (idMatch && idMatch[1]) {
        postId = idMatch[1];
      } else {
        postId = $("[data-post-id]").first().attr("data-post-id");
      }
      console.log("[HHPanda] PostId:", postId);
      if (!postId)
        return [];
      let chapterSt = "Full";
      const hasEpisodes = $(".halim-list-eps").length > 0 || (mediaType === "tv" || episode > 1);
      if (hasEpisodes) {
        chapterSt = `tap-${episode}`;
        if (episode < 10) {
          const epLink = $(`a[data-chapter='tap-${episode}']`).length > 0 ? `tap-${episode}` : $(`a[data-chapter='tap-0${episode}']`).length > 0 ? `tap-0${episode}` : `tap-${episode}`;
          chapterSt = epLink;
        }
      }
      console.log("[HHPanda] ChapterSt:", chapterSt);
      const streams = [];
      const servers = ["vip4k", "vip4kv2", "tiktik", "pro"];
      for (const sv of servers) {
        try {
          const playerUrl = `${BASE_URL}/player/player.php?action=dox_ajax_player&post_id=${postId}&chapter_st=${chapterSt}&type=${sv}&sv=1`;
          const playerHtml = yield (yield fetch(playerUrl, { headers: HEADERS })).text();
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
        } catch (e) {
        }
      }
      return streams;
    } catch (e) {
      console.error("[HHPanda]", e);
      return [];
    }
  });
}
