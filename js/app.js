for (const id of ['phDuotoneCss', 'phFillCss']) {
    const link = document.getElementById(id);
    if (link && (!link.sheet || (document.fonts && [...document.fonts].every(face => !face.family.includes(id === 'phFillCss' ? 'Phosphor-Fill' : 'Phosphor-Duotone'))))) link.href = link.href.replace('https://cdn.jsdelivr.net/npm/', 'https://unpkg.com/');
}
const brandImage = document.getElementById('eu4Logo');
const LOCAL_LOGO_SVG = 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2048%2048%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23FBE597%22/%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23B7791F%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath%20d%3D%22M24%203L6%2010v13c0%2011.4%207.7%2020.4%2018%2022%2010.3-1.6%2018-10.6%2018-22V10L24%203z%22%20fill%3D%22%2318181f%22%20stroke%3D%22url%28%23g%29%22%20stroke-width%3D%223%22/%3E%3Ctext%20x%3D%2224%22%20y%3D%2229%22%20fill%3D%22url%28%23g%29%22%20font-family%3D%22serif%22%20font-weight%3D%22700%22%20font-size%3D%2214%22%20text-anchor%3D%22middle%22%3EEU4%3C/text%3E%3C/svg%3E';
(() => {
    if (!brandImage) return;
    const orig = brandImage.getAttribute('src') || '';
    const srcs = [orig, `https://wsrv.nl/?url=${encodeURIComponent(orig)}&w=96&output=webp`, 'assets/logo.svg', LOCAL_LOGO_SVG];
    let idx = 0,
        t = null;
    const next = () => {
        clearTimeout(t);
        idx += 1;
        if (idx < srcs.length) {
            brandImage.src = srcs[idx];
            if (idx < srcs.length - 1) t = setTimeout(next, 3200);
        }
    };
    brandImage.addEventListener('load', () => clearTimeout(t));
    brandImage.addEventListener('error', next);
    if (brandImage.complete) {
        if (!brandImage.naturalWidth) next();
    } else {
        t = setTimeout(next, 3200);
    }
})();
(() => {
    'use strict';
    const STORAGE_KEYS = {
        favs: 'eu4_console_favs_v3',
        history: 'eu4_console_history_v3',
        custom: 'eu4_console_custom_v3',
        combos: 'eu4_console_combos_v3',
        recentTargets: 'eu4_console_recent_targets_v1',
        compact: 'eu4_console_compact_v1',
        collapsed: 'eu4_console_collapsed_v1',
        autoCopy: 'eu4_console_autocopy_v1',
        usage: 'eu4_console_usage_v1',
        sortMode: 'eu4_console_sort_v1',
        queue: 'eu4_console_queue_v1',
        sidebarCollapsed: 'eu4_console_sidebar_collapsed_v1',
        wikiTipHidden: 'eu4_console_wiki_tip_hidden_v1',
        armyCompPref: 'eu4_console_army_comp_pref_v1',
        navyCompPref: 'eu4_console_navy_comp_pref_v1',
        ideaPlanner: 'eu4_console_idea_planner_v1'
    };
    const TOGGLE_CMD_SET = new Set(['yesman', 'ti', 'fow', 'fast_colonize', 'ai', 'aiview', 'debug_mode']);
    const TOGGLE_DESC_MAP = {
        yesman: 'AI无条件接受（忘关会导致外交异常）',
        fast_colonize: '极速殖民（对 AI 同样生效，用完建议关闭）',
        ti: '消除未探索黑云',
        fow: '消除战争迷雾',
        ai: '冻结/恢复 AI 行动',
        aiview: 'AI 视野调试评分',
        debug_mode: '悬停显示省份 ID 与国家 Tag'
    };
    const WARN_CMD_SET = new Set(['bearhaslanded', 'combat_dice']);
    const activeToggleCmds = new Set();
    const MAX_IMPORT_BYTES = 3 * 1024 * 1024;
    const MAX_CUSTOM_ITEMS = 200;
    const MAX_CUSTOM_COMBOS = 40;
    const MAX_COMBO_STEPS = 60;
    const SAFE_COMBO_ID_RE = /^combo_[a-zA-Z0-9_-]{1,40}$/;
    const MAX_FAV_ITEMS = 3500;
    const VALID_TYPES = new Set(['breakthrough', 'monarch', 'general', 'religion', 'event']);
    const VALID_INPUTS = new Set(['none', 'number', 'tag', 'optional_tag', 'province', 'optional_prov', 'colonize_target', 'prov_pair', 'embrace_pair', 'cot_pair', 'cb_pair', 'num_opt_tag', 'estate_pair', 'idea_pair', 'leader_pips', 'date_str', 'text']);
    const SAFE_CUSTOM_ID_RE = /^custom_[a-zA-Z0-9_-]{1,40}$/;
    const __D = window.__EU4_DATA__ || {};
    const BUILTIN_DATA = [...(__D.CORE_COMMANDS || []), ...(__D.EVENT_COMMANDS || [])];
    const REGION_LABELS = {
        "eu_w": "西欧 / 不列颠 / 伊比利亚",
        "eu_c": "神罗 / 中欧 / 意大利",
        "eu_e": "东欧 / 北欧 / 巴尔干",
        "mena": "中东 / 北非 / 中亚",
        "asia_e": "东亚 / 中华 / 日本",
        "asia_s": "印度 / 东南亚",
        "africa": "撒哈拉以南非洲",
        "americas": "美洲 / 大洋洲 / 殖民领",
        "special": "特殊 / 彩蛋"
    };
    const HOT_COUNTRY_SET = new Set(["ADU", "AKS", "ARA", "ARB", "ASK", "AUH", "AVE", "AYU", "AZT", "BAH", "BAV", "BHA", "BNG", "BOH", "BRA", "BUR", "BYZ", "CAS", "CSU", "DAI", "DAN", "DEC", "DLH", "EGY", "EIC", "ENG", "ERS", "ETH", "FRA", "GBR", "GER", "GLH", "HAB", "HIN", "HLR", "HUN", "INC", "ITA", "JAP", "KAZ", "KOR", "LAE", "LIT", "LOT", "MAJ", "MAL", "MAM", "MCH", "MGE", "MLC", "MLO", "MNG", "MOR", "MOS", "MSA", "MUG", "NAP", "NED", "ODA", "OIR", "PAP", "PER", "PLC", "POL", "POR", "PRU", "QNG", "ROM", "RUS", "SAX", "SCA", "SCO", "SER", "SIA", "SPA", "SWE", "SWI", "TAU", "TEU", "TIM", "TUR", "UBV", "USA", "VEN", "VIJ", "YUA", "ZAN"]);
    const COUNTRY_TAGS_RAW = __D.COUNTRY_TAGS_RAW;
    const COUNTRY_SLANG = {
        TUR: ['土鸡', '绿鸡', '奥斯曼帝国', 'asm', 'tuji'],
        FRA: ['法妖', '法爷', '法国', '蓝妖', 'fg', 'fayao'],
        MNG: ['明朝', '明帝国', '天朝', 'dm', 'daming'],
        QNG: ['清朝', '满清', 'dq', 'daqing'],
        MCH: ['女真', '满洲', 'mz', 'manzhou'],
        RUS: ['毛子', '俄国', '沙俄', 'els', 'maozi'],
        MOS: ['毛子', '莫斯科大公国', 'msk'],
        ENG: ['带英', '英国', '牛牛', 'yg', 'ygl', 'daiying'],
        GBR: ['带英', '英国', '不列颠', 'dbld', 'yingguo'],
        HAB: ['奥皇', '白妖', '哈布斯堡', 'adl', 'aohuang'],
        HLR: ['神罗', '神圣罗马', 'hre', 'sl'],
        PRU: ['普妖', '普鲁士王国', 'pls', 'puyao'],
        BRA: ['勃兰登堡', '老勃', 'bldb', 'blb'],
        BUR: ['大勃', '勃艮第', 'bgd', 'dabo'],
        NED: ['荷兰', '低地', 'ndl', 'helan'],
        CAS: ['卡卡', '卡斯蒂利亚', 'ksdly', 'kaka'],
        SPA: ['板鸭', '西板鸭', 'xby', 'banya'],
        ARA: ['阿拉贡', 'alg'],
        POR: ['葡萄', '牙牙', 'pty', 'putao'],
        POL: ['大波波', '波波', 'bl', 'bobo'],
        PLC: ['波立', '波立联', 'blf', 'boli'],
        BYZ: ['拜拜', '紫凤凰', '东罗', '东罗马', 'bzt', 'zifenghuang'],
        MAM: ['麻木', '马穆鲁克', 'mmlk', 'mamu'],
        JAP: ['幕府', '鬼子', '东瀛', 'rb', 'riben'],
        ASK: ['足利幕府', '幕府', 'zl'],
        ODA: ['织田信长', '信长', 'zt'],
        KOR: ['棒子', '高丽', 'cx', 'chaoxian'],
        SWE: ['瑞妖', '瑞典', 'rd', 'ruiyao'],
        DAN: ['丹麦', '卡尔马', 'dm2'],
        BOH: ['波西米亚', '波希米亚', '红白', 'bxmy'],
        VEN: ['威尼斯', '威妖', 'wns'],
        PAP: ['教皇', '教宗', 'jhg'],
        ITA: ['意呆', '意大利', 'ydl'],
        ROM: ['罗马', '大罗马', 'lm'],
        MUG: ['鸡爪', '莫卧儿', 'mwe', 'jizhua'],
        TIM: ['帖木儿', '帖爷', 'tme'],
        PER: ['波斯', '伊朗', 'bs'],
        OIR: ['瓦剌', '蒙古', 'wl'],
        YUA: ['大元', '元朝', 'dy'],
        USA: ['美国', '美帝', '美利坚', '十三殖民地', 'mg', 'meiguo'],
        AZT: ['阿兹特克', '阿兹', 'aztk'],
        INC: ['印加', '太阳帝国', 'yj', 'yinjia'],
        CSU: ['库斯科', '印加前身', 'ksk'],
        HUN: ['匈牙利', '大匈', '黑军', '马加什', 'xyl'],
        LOT: ['洛泰尔', '中法兰克', 'lte'],
        SCO: ['苏格兰', '高地', '凯尔特', 'sgl', 'sugelan'],
        SWI: ['瑞士', '雇佣兵', '阿尔卑斯', 'rs', 'ruishi'],
        BAV: ['巴伐利亚', '南德', '维特尔斯巴赫', 'bfly'],
        UBV: ['慕尼黑', '巴伐利亚', 'mnh'],
        SAX: ['萨克森', '迈森', '德累斯顿', 'sks', 'sakesen'],
        TEU: ['条顿', '条顿骑士团', '圣军', 'td', 'tiaodun'],
        SER: ['塞尔维亚', '拉撒路', '贝尔格莱德', 'sewy'],
        EGY: ['埃及', '尼罗河', 'aiji', 'aj'],
        ARB: ['阿拉伯', '哈里发', 'alb'],
        ETH: ['埃塞俄比亚', '埃塞', '祭司王', '科普特', 'asby'],
        AKS: ['阿克苏姆', 'aks'],
        MOR: ['摩洛哥', '马格里布', 'mlg'],
        ADU: ['安达卢西亚', 'adlxy'],
        MAL: ['马里', '曼萨穆萨', '西非黄金', 'mali'],
        ZAN: ['基尔瓦', '桑给巴尔', '东非金矿', 'jew', 'jierwa', 'kil'],
        VIJ: ['毗奢耶那伽罗', '大黄', '南印', 'psynjl', 'dahuang'],
        BHA: ['婆罗多', 'pld'],
        BAH: ['巴赫曼尼', '大蓝印', 'bhmn'],
        DEC: ['德干', 'degan'],
        HIN: ['印度斯坦', 'ydst'],
        BNG: ['孟加拉', '恒河', 'mjl', 'mengjiala', 'ben'],
        DLH: ['德里', '德里苏丹', 'dl', 'deli'],
        AYU: ['阿瑜陀耶', '大城', 'ayty'],
        SIA: ['暹罗', '泰国', 'xianluo', 'xl'],
        MAJ: ['满者伯夷', '爪哇', 'mzby'],
        MSA: ['马来亚', '印尼', 'malaiya', 'mly'],
        DAI: ['大越', '越南', '安南', '红河', 'dayue', 'yuenan'],
        MLC: ['马六甲', '海峡', 'mlj', 'maliujia'],
        KAZ: ['喀山', '游牧', 'ks', 'kashan'],
        GLH: ['金帐', '金帐汗国', 'jinzhang', 'jzhg'],
        MGE: ['蒙古帝国', '大蒙古', 'mgdg'],
        TAU: ['东吁', '缅甸', '莽应龙', 'dongyu', 'miandian']
    };
    const PROV_SLANG = {
        '151': ['君堡', '伊斯坦布尔', '君士坦丁', 'jstd', 'junbao'],
        '118': ['罗马城', '教廷', 'lm', 'luoma'],
        '183': ['巴黎', 'bl', 'bali'],
        '236': ['伦敦', 'ld', 'lundun'],
        '134': ['维也纳', 'wyn'],
        '50': ['柏林', 'bolin'],
        '1816': ['顺天', '京师', 'bj', 'beijing'],
        '1821': ['应天', '金陵', 'nj', 'nanjing'],
        '667': ['广州', 'gz', 'guangzhou'],
        '1020': ['京都', '平安京', 'jd', 'kyoto'],
        '1028': ['江户', '东京', 'jh', 'edo'],
        '223': ['阿尔罕布拉', '阿宫', 'glnd'],
        '126': ['马耳他要塞', 'met'],
        '379': ['圣城', 'ylsl'],
        '385': ['天房', 'mj'],
        '73': ['奥地利金矿', 'tle'],
        '1766': ['塞尔维亚金矿', 'ksw'],
        '2754': ['西班牙金矿', 'lmc'],
        '795': ['波托西银矿', 'btx'],
        '2315': ['苏伊士运河', 'sys'],
        '835': ['巴拿马运河', 'bnm'],
        '965': ['纽约', '曼哈顿', 'ny', 'manhattan'],
        '12': ['哥本哈根', '厄勒海峡', 'gbhg'],
        '45': ['吕贝克', '汉萨', 'lbk'],
        '97': ['阿姆斯特丹', 'ams'],
        '101': ['热那亚', 'rny'],
        '104': ['米兰', 'ml'],
        '112': ['威尼斯', 'wns'],
        '149': ['埃迪尔内', 'adn'],
        '154': ['洪特', '匈牙利金矿', 'ht'],
        '224': ['塞维利亚', 'swly'],
        '226': ['直布罗陀', 'zblt'],
        '266': ['布拉格', 'blg'],
        '346': ['塔菲拉勒特', '摩洛哥金矿', 'tfllt'],
        '358': ['亚历山大', 'ylsd'],
        '361': ['开罗', 'kl'],
        '522': ['德里', 'dl'],
        '524': ['阿格拉', '泰姬陵', 'agl'],
        '596': ['马六甲', 'mlj'],
        '600': ['阿瑜陀耶', 'ayty'],
        '609': ['吴哥窟', 'wgk'],
        '808': ['库斯科', '马丘比丘', 'ksk'],
        '1120': ['班布克', '西非金矿', 'bbk'],
        '1121': ['布雷', '西非金矿', 'bl'],
        '1177': ['好望角', '开普敦', 'hwj'],
        '2444': ['喀山金矿', '巴什基尔', 'bsje'],
        '2999': ['霍尔木兹', 'hemz'],
        '613': ['河内', '升龙', '大越首都', 'hn'],
        '586': ['勃固', '大金塔', 'bg']
    };
    const COUNTRY_TAGS = COUNTRY_TAGS_RAW.map(([tag, cn, en, rc]) => {
        const region = REGION_LABELS[rc] || rc;
        const isHot = HOT_COUNTRY_SET.has(tag);
        const slang = COUNTRY_SLANG[tag] || [];
        return {
            tag,
            cn,
            en,
            rc,
            region,
            isHot,
            slang,
            tagLower: tag.toLowerCase(),
            cnLower: cn.toLowerCase(),
            enLower: en.toLowerCase(),
            searchStr: `${tag} ${cn} ${en} ${region} ${slang.join(' ')}`.toLowerCase()
        };
    });
    const PROV_CAT_LABELS = {
        "cap": "首都 / 商港",
        "gold": "金矿 / 名矿",
        "holy": "圣城 / 奇观",
        "strat": "运河 / 要冲"
    };
    const HOT_PROVINCES_RAW = __D.HOT_PROVINCES_RAW;
    const HOT_PROVINCES = HOT_PROVINCES_RAW.map(([id, cn, en, cat, note]) => {
        const catLabel = PROV_CAT_LABELS[cat] || cat;
        const slang = PROV_SLANG[id] || [];
        return {
            id,
            cn,
            en,
            cat,
            catLabel,
            note,
            slang,
            cnLower: cn.toLowerCase(),
            enLower: en.toLowerCase(),
            searchStr: `${id} ${cn} ${en} ${catLabel} ${note} ${slang.join(' ')}`.toLowerCase()
        };
    });
    const PROV_NAME_MAP = Object.create(null);
    HOT_PROVINCES.forEach((p) => {
        PROV_NAME_MAP[p.id] = p.cn;
    });
    Object.assign(PROV_NAME_MAP, {"1":"斯德哥尔摩","2":"Östergötland","3":"Kalmar","4":"Bergslagen","5":"Värmland","6":"Lund","7":"Skaraborg","8":"达拉纳 (大铜山)","9":"Hälsingland","10":"Jämtland","11":"Västerbotten","12":"哥本哈根","13":"Slesvig","14":"Fyn","15":"Vestjylland","16":"Bohuslän","17":"Akershus","18":"Lappland","19":"Österbotten","20":"Trøndelag","21":"Hålogaland","22":"Opplanda","23":"Bergenhus","24":"Stavanger","25":"哥得兰","26":"Halland","27":"Åbo","28":"Nyland","29":"Tavastland","30":"Viborg","31":"Savolax","32":"Kexholm","33":"涅瓦 (圣彼得堡)","34":"Ingermanland","35":"Ösel","36":"Reval","37":"Livland","38":"Riga","39":"Goldingen","40":"Memel","41":"柯尼斯堡","42":"Warmia","43":"但泽","44":"Hamburg","45":"吕贝克","46":"Rostock","47":"Stralsund","48":"Kolberg","49":"新马克","50":"柏林","51":"Ruppin","52":"Magdeburg","53":"Lüneburg","54":"Stade","55":"Oldenburg","56":"Osnabrück","57":"Brunswick","58":"Anhalt","59":"Wittenberg","60":"Bautzen","61":"Dresden","62":"Leipzig","63":"Erfurt","64":"Landshut","65":"München","66":"Bamberg","67":"Nürnberg","68":"Memmingen","69":"Dortmund","70":"Stuttgart","71":"Ansbach","72":"Breisgau","73":"蒂罗尔","74":"Baden","75":"Straßburg","76":"Salzburg","77":"Heidelberg","78":"Mainz","79":"Würzburg","80":"Trier","81":"Oberhessen","82":"Westfalen","83":"Nassau","84":"Berg","85":"科隆","86":"Münster","87":"Calais","88":"Artois","89":"Picardie","90":"Bruges","91":"Hainaut","92":"Brussels","93":"Liège","94":"Luxemburg","95":"Breda","96":"Zeeland","97":"阿姆斯特丹","98":"乌得勒支","99":"Gelre","100":"Friesland","101":"热那亚","102":"Nice","103":"Turin","104":"米兰","105":"Parma","106":"Modena","107":"Brescia","108":"Verona","109":"Mantua","110":"Trentino","111":"Friuli","112":"威尼斯","113":"Ferrara","114":"Ravenna","115":"Pisa","116":"佛罗伦萨","117":"Siena","118":"罗马","119":"Ancona","120":"Abruzzi","121":"那不勒斯","122":"Salento","123":"Calabria","124":"Messina","125":"Palermo","126":"马耳他","127":"Sassari","128":"Unterkärnten","129":"Krain","130":"Istria","131":"Zagreb","132":"Steiermark","133":"Ob der Enns","134":"维也纳","135":"Sopron","136":"Split","137":"Ragusa","138":"Zeta","139":"Hum","140":"Bosnia","141":"Smederevo","142":"Corfu","143":"Vlorë","144":"Epirus","145":"Morea","146":"雅典","147":"Thessaly","148":"Macedonia","149":"埃迪尔内","150":"Nikopol","151":"君士坦丁堡","152":"Varasd","153":"佩斯","154":"洪特 (斯洛伐克)","155":"Békés","156":"Temes","157":"Bihar","158":"Maros","159":"Silistria","160":"Oltenia","161":"Tîrgoviste","162":"Zemplén","163":"Crete","164":"Naxos","165":"Bern","166":"Waldstätte","167":"Caux","168":"Caen","169":"Armor","170":"Finistère","171":"Vannetais","172":"Nantais","173":"Labourd","174":"Bordeaux","175":"Armagnac","176":"Béarn","177":"Maine","178":"Anjou","179":"Berry","180":"Haut-Poitou","181":"Rethel","182":"Valois","183":"巴黎","184":"Orleanais","185":"Nemours","186":"Reims","187":"Barrois","188":"Metz","189":"Lothringen","190":"Bourbonnais","191":"Nivernais","192":"Dijonnais","193":"Franche-Comté","194":"Périgord","195":"Limousin","196":"Toulouse","197":"Roussillon","198":"Rouergue","199":"Auvergne","200":"Montpellier","201":"Aix","202":"阿维尼翁","203":"Lyonnais","204":"Dauphiné","205":"Chambery","206":"Corunna","207":"Asturias","208":"León","209":"Vizcaya","210":"Navarra","211":"Huesca","212":"Girona","213":"Barcelona","214":"萨拉戈萨","215":"Valladolid","216":"Salamanca","217":"马德里","218":"Badajoz","219":"Toledo","220":"València","221":"Murcia","222":"Almería","223":"格拉纳达","224":"塞维利亚","225":"Córdoba","226":"直布罗陀","227":"里斯本","228":"Beira","229":"Beja","230":"Algarve","231":"Porto","232":"Bragança","233":"Cornwall","234":"汉普郡","235":"Kent","236":"伦敦","237":"Oxford","238":"Essex","239":"Gloucester","240":"Shrewsbury","241":"Glamorgan","242":"Gwynedd","243":"Lincolnshire","244":"Lancashire","245":"York","246":"Northumberland","247":"Cumbria","248":"洛锡安","249":"Ayrshire","250":"Perth","251":"Aberdeen","252":"Inverness","253":"Outer Hebrides","254":"Poznan","255":"Kalisz","256":"Plock","257":"华沙","258":"Sieradz","259":"Sandomierz","260":"Lublin","261":"Halicz","262":"克拉科夫","263":"Ratibor","264":"Breslau","265":"Brno","266":"布拉格","267":"Plzen","268":"Suceava","269":"Podlasie","270":"特拉凯","271":"Samogitia","272":"Vilna","273":"Latgalia","274":"Pskov","275":"Polotsk","276":"Minsk","277":"Brest","278":"Pinsk","279":"Volhynia","280":"基辅","281":"Podolia","282":"Yedisan","283":"Zaporozhia","284":"Crimea","285":"Caffa","286":"Azov","287":"Kuban","288":"Lower Don","289":"Chernigov","290":"Poltava","291":"Kharkov","292":"Mogilev","293":"Smolensk","294":"Tver","295":"莫斯科","296":"Kaluga","297":"Bryansk","298":"Kursk","299":"Voronezh","300":"Tula","301":"Ryazan","302":"Tambov","303":"Saratov","304":"Penza","305":"Perm","306":"Nizhny Novgorod","307":"Vladimir","308":"Yaroslavl","309":"Olonets","310":"诺夫哥罗德","311":"Kholm","312":"Beloozero","313":"Soroka","314":"Vologda","315":"Finnmark","316":"Kocaeli","317":"Hüdavendigar","318":"Sugla","319":"门泰谢","320":"罗得岛","321":"塞浦路斯","322":"Kütahya","323":"Konya","324":"Karaman","325":"Kastamonu","326":"Ankara","327":"Adana","328":"Sinop","329":"Sivas","330":"Trebizond","331":"Erzurum","332":"Marash","333":"Majorca","334":"Tangiers","335":"Melilla","336":"Tlemcen","337":"Oran","338":"Mitidja","339":"Kabylia","340":"Constantine","341":"Tunis","342":"Gharb","343":"Fez","344":"Marrakech","345":"Abda","346":"塔菲拉勒特","347":"Ifni","348":"Sus","349":"Figuig","350":"Laghouat","351":"Biskra","352":"Gafsa","353":"Tataouine","354":"Tripoli","355":"Sirt","356":"Benghazi","357":"Darnah","358":"亚历山大","359":"Fayyum","360":"Qus","361":"开罗","362":"Rosetta","363":"Damietta","364":"Gaza","365":"Sinai","366":"Gran Canaria","367":"The Azores","368":"Madeira","369":"Orkney","370":"Reykjavik","371":"Akureyri","372":"Tyrone","373":"Pale","374":"Leinster","375":"Limerick","376":"Connaught","377":"阿勒颇","378":"Tarabulus","379":"耶路撒冷","380":"Al Karak","381":"Ajlun","382":"Damascus","383":"Tabuk","384":"麦地那","385":"麦加","386":"Bishah","387":"Mokha","388":"Aden","389":"Mukalla","390":"萨那","391":"Najran","392":"Al-Arid","393":"Jabal Shammar","394":"Al-Qatif","395":"Qatar","396":"Bahrain","397":"Bani Yas","398":"Qawasim","399":"Batinah","400":"Muscat","401":"Dhofar","402":"Qishn","403":"尼兹瓦","404":"Liwa","405":"Tadmor","406":"Haditha","407":"Ar Raqqa","408":"Basra","409":"卡尔巴拉","410":"巴格达","411":"Mosul","412":"Ahvaz","413":"Khorramabad","414":"Hamadan","415":"Kirkuk","416":"大不里士","417":"Lahijan","418":"Diyarbakir","419":"埃里温","420":"Ganja","421":"希尔凡","422":"Imereti","423":"第比利斯","424":"Ardabil","425":"Dagestan","426":"Amol","427":"Qumis","428":"德黑兰","429":"伊斯法罕","430":"Dashtistan","431":"Mogostan","432":"Kerman","433":"Yazd","434":"Quhistan","435":"Zaranj","436":"Birjand","437":"Kopet Dag","438":"Karakum","439":"Mangyshlak","440":"Qaraqalpak","441":"希瓦","442":"Bukhara","443":"Ustyurt","444":"Charjuy","445":"Merv","446":"Herat","447":"Kandahar","448":"Gazni","449":"Ghor","450":"Balkh","451":"Kabul","452":"Badakhshan","453":"Qarshi","454":"撒马尔罕","455":"Kyzylkum","456":"Turkestan","457":"Tashkent","458":"Kokand","459":"Taraz","460":"Uzkend","461":"Almaty","462":"Odishi","463":"Circassia","464":"Astrakhan","465":"Nogay","466":"萨莱","467":"Borisoglebsk","468":"Manych","469":"Ryn","470":"Bayuly","471":"Alimuly","472":"Zhetyru","473":"Samara","474":"Yaik","475":"Bashkortostan","476":"Kypshak","477":"Nadym","478":"Argyn","479":"Kerey","480":"Pegaya Orda","481":"百慕大","482":"Bahamas","483":"Turks Islands","484":"Havana","485":"Moron","486":"Guantanamo","487":"Jamaica","488":"Zui","489":"托尔图加","490":"Bani","491":"Aruba","492":"博里肯","493":"St. Thomas","494":"St. Kitts","495":"Antigua","496":"Guadelupe","497":"Dominica","498":"Martinique","499":"St. Lucia","500":"St. Vincent","501":"Barbados","502":"Trinidad","503":"Kutch","504":"Thatta","505":"Sehwan","506":"木尔坦","507":"Lahore","508":"Kashmir","509":"Kangra","510":"Sirhind","511":"Garhwal","512":"Jangladesh","513":"Jaisalmer","514":"马尔瓦尔","515":"Girnar","516":"Baroda","517":"Surat","518":"Chittor","519":"Dhundar","520":"Mewat","521":"Rajkot","522":"德里","523":"Lucknow","524":"阿格拉 (中央河间)","525":"Gird","526":"Mandu","527":"Burhanpur","528":"Hadoti","529":"Thana","530":"Dabhol","531":"North Kanara","532":"Raichur","533":"Mysore","534":"Calicut","535":"Kochin","536":"Madurai","537":"Venad","538":"Kongu","539":"Tondainadu","540":"Cuddalore","541":"毗奢耶那伽罗","542":"Golconda","543":"Velanadu","544":"Ahmadnagar","545":"道拉塔巴德","546":"East Berar","547":"Bastar","548":"Illichpur","549":"Kalingandhra","550":"Mahakoshal","551":"Mandla","552":"克塔克","553":"Sambalpur","554":"Baisi Rajya","555":"Jaunpur","556":"Lower Doab","557":"加德满都","558":"Pataliputra","559":"Jhansi","560":"Jharkhand","561":"Bengal Delta","562":"Koch","563":"Gauda","564":"达卡","565":"Thimpu","566":"Assam","567":"Silhet","568":"Chittagong","569":"Bijapur","570":"Naga","571":"Darrang","572":"Kotte","573":"Cachar","574":"The Andamans","575":"Gwadar","576":"Kalat","577":"Quetta","578":"Roh","579":"Mrauk U","580":"Kale","581":"Sagaing","582":"Mong Yang","583":"Hsenwi","584":"Ava","585":"Taungoo","586":"勃固","587":"Kengtung","588":"Mong Nai","589":"Chiang Mai","590":"Martaban","591":"Tavoy","592":"Ratchaburi","593":"Nakhon Si Thammarat","594":"Pattani","595":"Perak","596":"马六甲","597":"Johor","598":"Pahang","599":"Kelantan","600":"阿瑜陀耶","601":"Sukhothai","602":"Chiang Rai","603":"Nakhon Thung Yai","604":"Oudong","605":"Prey Nokor","606":"Panduranga","607":"Vijaya","608":"Attapeu","609":"吴哥","610":"Thanh Hoa","611":"Sikhottabong","612":"Khorat","613":"东京 (河内/升龙)","614":"Vientiane","615":"Luang Prabang","616":"Cao Bang","617":"哥打拉贾","618":"Riau","619":"Batak","620":"Siak","621":"Bengkulu","622":"Palembang","623":"Tulangbewang","624":"Banten","625":"Kawali","626":"Karta","627":"Blambangan","628":"Surabaya","629":"Demak","630":"Kalapa","631":"巴厘","632":"Sumbawa","633":"Flores","634":"Sumba","635":"West Timor","636":"Brunei","637":"Api-Api","638":"Kutai","639":"Banjar","640":"Sambas","641":"Makassar","642":"Kolaka","643":"Poso","644":"Manado","645":"Buru","646":"Ambon","647":"Ceram","648":"Halmahera","649":"Ternate","650":"Tidore","651":"Sulu","652":"Maguindanao","653":"Lanao","654":"Samar","655":"Palawan","656":"Manila","657":"Ilocos","658":"Cagayan","659":"Lingga","660":"Sibsongbanna","661":"Dali","662":"Yunnan","663":"Guangnan","664":"Lingyun","665":"Shiuhing","666":"Kingchow","667":"广州","668":"Macau","669":"Fuzhou","670":"Ganzhou","671":"Changsha","672":"Wuling","673":"Zhenyuan","674":"Guiyang","675":"Umung","676":"Shigatse","677":"拉萨","678":"Tachienlu","679":"成都","680":"Chongqing","681":"Yichang","682":"Wuchang","683":"Nanchang","684":"杭州","685":"Yangzhou","686":"Anqing","687":"Nanyang","688":"Kaifeng","689":"Hanzhong","690":"Qingzhou","691":"Jinan","692":"Huaiqing","693":"Taiyuan","694":"Pingyang","695":"Hejian","696":"Baoding","697":"Datong","698":"宁夏","699":"Lanzhou","700":"Xi'an","701":"Ordos","702":"Hohhot","703":"Chengde","704":"Ningyuan","705":"Gyegu","706":"Tsaidam","707":"Yumen","708":"Zhangye","709":"Alxa","710":"Hotan","711":"Qarqan","712":"Aksu","713":"Bechbaliq","714":"Hoboksar","715":"Urumqi","716":"Tannu Uriankhai","717":"Kherlen","718":"Kobdo","719":"Uliastai","720":"Dornogovi","721":"Setsen","722":"Jirem","723":"Xilin Gol","724":"Hulunbuir","725":"Cicigar","726":"Shenyang","727":"Aigun","728":"Tuwan","729":"Bohori","730":"Girin","731":"Ilan Hala","732":"Hamheung","733":"Hwangju","734":"Wonju","735":"汉城","736":"Sangju","737":"Jeonju","738":"Sakam","739":"喀什噶尔","740":"Chanderi","741":"Cumana","742":"Angostura","743":"Essequibo","744":"Demerara","745":"Paramaribo","746":"Cayenne","747":"Amapa","748":"Belem","749":"Maranhao","750":"Crato","751":"Ceara","752":"Oeiras","753":"Rio Grande","754":"Paraiba","755":"Pernambuco","756":"巴伊亚","757":"Ilheus","758":"Goias","759":"Diamantina","760":"Porto Seguro","761":"Espirito Santo","762":"Sao Tome","763":"里约热内卢","764":"Santo Amaro","765":"Minas Gerais","766":"Sao Vicente","767":"Ortelsburg","768":"Guayra","769":"Curitiba","770":"Braslaw","771":"Vitebsk","772":"Uruguay","773":"Banda Oriental","774":"Al-Junaynah","775":"Asuncion","776":"Concepcion","777":"Corrientes","778":"Rio de la Plata","779":"Tandil","780":"Candelaria","781":"Puerto Deseado","782":"Tierra del Fuego","783":"Kawesqar","784":"Huillimapu","785":"Pehuenmapu","786":"Carmen","787":"Picunmapu","788":"Angoche","789":"Mtetwa","790":"Chaco Austral","791":"Catamarca","792":"Copiapo","793":"Iquique","794":"Jujuy","795":"波托西","796":"Arica","797":"Oruro","798":"Mbwila","799":"Chaco Boreal","800":"Chiquitos","801":"Cochabamba","802":"Chuquiabo","803":"Moxos","804":"Puno","805":"Arequipa","806":"Nazca","807":"阿班凯","808":"库斯科","809":"Lima","810":"Huancavelica","811":"Jauja","812":"昌昌","813":"Cajamarca","814":"Huanuco","815":"Iquitos","816":"Tumbes","817":"Canari","818":"Canelos","819":"Guayaquil","820":"基多","821":"Quijos","822":"Caqueta","823":"Cauca","824":"Mariquita","825":"Bogota","826":"Choco","827":"Antioquía","828":"卡塔赫纳","829":"Magdalena","830":"Maracaibo","831":"Caracas","832":"Tunja","833":"Algoa Bay","834":"Barinas","835":"巴拿马","836":"Chorotega","837":"Nicaragua","838":"Mosquito","839":"Pipil","840":"Honduras","841":"Guatemala","842":"佩滕","843":"Belize","844":"Zapotec","845":"Campeche","846":"索图塔","847":"Mixtec","848":"Tohancapan","849":"Tlapanec","850":"Tlaxcala","851":"Zacatula","852":"墨西哥城","853":"Tlapacoyan","854":"Sayultecas","855":"Totorames","856":"萨卡特卡斯","857":"Guachichil","858":"Tamaulipas","859":"Sinaloa","860":"Tepehuan","861":"Coahuila","862":"Yaqui","863":"Suma","864":"Concho","865":"Cochimi","866":"Guaycura","867":"Cahuilla","868":"Chumash","869":"T'epot'aha'l","870":"Lakisamni","871":"Pomo","872":"Shayuusht'la","873":"Tsinuk","874":"Duwamish","875":"塔奇尼","876":"Yavapé","877":"Akimel","878":"Kinyaa'aanii","879":"Ndee","880":"Ohkay Owingeh","881":"Tsiahahéndé","882":"Mashgaléndé","883":"Tche Sha","884":"Auia","885":"Gulgahén","886":"Waco","887":"Tickanwa'tic","888":"Atakapa","889":"Nawunena","890":"Tokinahyup","891":"Naisha","892":"Kitkit'ish","893":"Chitimacha","894":"Kadohadacho","895":"Anilco","896":"Yscani","897":"Casqui","898":"Kanza","899":"Pahatsi","900":"Tamaroa","901":"Tsawi","902":"Niuachi","903":"Omaha","904":"Wahpetunwan","905":"Baxoje","906":"Ithanktunwanna","907":"Ithanktunwan","908":"Sisithunwan","909":"Nueta","910":"Makoua","911":"Baawitigon","912":"Osaakiiwaki","913":"Meskwaki","914":"Ho-Chunk","915":"Peewareewa","916":"Kaskankaham","917":"卡霍基亚","918":"Chucalissa","919":"Chickasha","920":"Chahta","921":"Ishenoca","922":"Tohome","923":"Pensacola","924":"Tawasa","925":"Coweta","926":"Eyeish","927":"Timucua","928":"Apalachee","929":"Guale","930":"Kasihta","931":"Coosa","932":"Issati","933":"Iswa","934":"Tsoyaha","935":"Chiaha","936":"Joara","937":"Skarureh","938":"Pomouik","939":"Kaskinampo","940":"Kentahke","941":"Ouasioto","942":"Waayaanthanwa","943":"Atchakangouen","944":"Bodewadmik","945":"Michigami","946":"Hotaawathipi","947":"Kentaientonga","948":"Ohiyo","949":"Monacan","950":"Chesapeake","951":"Kanawha","952":"Powhatan","953":"皮斯卡塔韦","954":"Erielhonan","955":"Conestoga","956":"Sakimauchheening","957":"Wicontiss","958":"Onodowaga","959":"Gayogohono","960":"Onondagaono","961":"Onyo'taaka","962":"Unami","963":"Machkantowoon","964":"Kanien'kehaka","965":"曼哈顿 (纽约)","966":"Nipmuc","967":"Narraganset","968":"Massachusett","969":"Mahican","970":"Amoskeag","971":"Penapawsket","972":"Nuu-chah-nulth","973":"Skwxwu'mesh","974":"Kwakwaka'wakw","975":"Tsimshian","976":"Tlingit","977":"Yakutat","978":"Kenai","979":"Unangan","980":"Beothuk","981":"Taqamkuk","982":"Onamagag","983":"Epagoitgnag","984":"Segepenegatic","985":"Petkootkweak","986":"Gespegeogag","987":"Onguhiara","988":"Attignawantan","989":"Attigneenongnahac","990":"Maisouna","991":"Odishkwaagamiig","992":"Weskarini","993":"Osheaga","994":"Stadacona","995":"Toutouskak","996":"Oumamiwek","997":"Chisedec","998":"Qikirmiut","999":"Cisasipi","1000":"Iyiyiw","1001":"Marameg","1002":"Abitibi","1003":"Mosoni","1004":"Attawapiskat","1005":"Mushkegowuk","1006":"阿希亚尔米尤特","1007":"Gojijiwininiwag","1008":"Wiinibig","1009":"Atikaki","1010":"Manitowapow","1011":"Kinougeoulini","1012":"Satsuma","1013":"Cheongju","1014":"Bungo","1015":"Okinawa","1016":"Ha Tinh","1017":"Suo","1018":"Izumo","1019":"播磨","1020":"京都","1021":"Settsu","1022":"Indrapura","1023":"Echizen","1024":"Echigo","1025":"Uzen","1026":"Rikuzen","1027":"Hitachi","1028":"武藏 (江户)","1029":"甲斐","1030":"Owari","1031":"Kamikawa","1032":"The Kurils","1033":"Sakhalin","1034":"Kamchatka","1035":"Penzhina","1036":"Kolyma","1037":"Omolon","1038":"Karalveyem","1039":"Verkhoyansk","1040":"Suntar Khayata","1041":"Gizhiga","1042":"Sakha","1043":"Okhotsk","1044":"Tauisk","1045":"Yakut","1046":"Maya","1047":"Jugjur","1048":"Miyoo Gasan","1049":"Haiilanboo","1050":"Deren","1051":"Aldan","1052":"Stanovoy","1053":"Hinggan","1054":"Mukhtuya","1055":"Kirenga","1056":"Barguzin","1057":"Ude","1058":"Onan Gol","1059":"East Tunguska","1060":"Irkutsk","1061":"West Tunguska","1062":"Angara","1063":"Sayan","1064":"Tomsk","1065":"Kuznetsk","1066":"Altai Uriankhai","1067":"Turukhan","1068":"Ket","1069":"Surgut","1070":"Narim","1071":"Irtesh","1072":"Obdorsk","1073":"Berezov","1074":"Sibir","1075":"Tyumen","1076":"Kurgan","1077":"Solikamsk","1078":"Tura","1079":"Viatka","1080":"Pelym","1081":"Simbirsk","1082":"喀山","1083":"Vetluga","1084":"Wadjuk","1085":"Paredarerme","1086":"Kaurna","1087":"Wurundjeri","1088":"Wergaia","1089":"Wiradjuri","1090":"Eora","1091":"Kamilaroi","1092":"Gubbi-Gubbi","1093":"Yagalingu","1094":"Turrbal","1095":"Falklands","1096":"佛得角","1097":"Fernando Po","1098":"St. Helena","1099":"Socotra","1100":"Mahe","1101":"Hollhavai","1102":"Mauritius","1103":"Île Bourbon","1104":"Eiriksfjord","1105":"Vestbygden","1106":"Whangarei","1107":"Taranaki","1108":"Tauranga","1109":"Timaru","1110":"Agadir","1111":"Arguin","1112":"Trarza","1113":"Cayor","1114":"Gabu","1115":"Brakna","1116":"Wolof","1117":"Futa Jallon","1118":"Sierra Leone","1119":"Grain Coast","1120":"班布克","1121":"布雷","1122":"Bagoe","1123":"Segu","1124":"Joma","1125":"Kong","1126":"Ivory Coast","1127":"Tuat","1128":"Taudeni","1129":"Azawad","1130":"Tadmekka","1131":"Massina","1132":"廷巴克图","1133":"Gao","1134":"杰内","1135":"Yatenga","1136":"Gurma","1137":"Wagadugu","1138":"Kumasi","1139":"Gold Coast","1140":"Abomey","1141":"Whydah","1142":"Dendi","1143":"Borgu","1144":"Oyo","1145":"Nupe","1146":"Ife","1147":"贝宁","1148":"Gobir","1149":"Katsina","1150":"Zamfara","1151":"Bonny","1152":"Idah","1153":"Pindinga","1154":"Zazzau","1155":"Kano","1156":"Damagaram","1157":"Borno","1158":"Kanem","1159":"Bagirmi","1160":"Mandara","1161":"Bauchi","1162":"Wukari","1163":"Calabar","1164":"Cameroon","1165":"Gabon","1166":"Loango","1167":"Luanda","1168":"Mbamba","1169":"Anziku","1170":"姆彭巴","1171":"Ndongo","1172":"Benguela","1174":"Ezorongondo","1175":"Lesser Namaqualand","1176":"Roggeveld","1177":"开普敦","1178":"Great Karoo","1179":"Swellendam","1180":"Xhosa","1181":"Natal","1182":"Matsolo","1183":"Inhambane","1184":"津巴布韦","1185":"Butua","1186":"Sofala","1187":"Sena","1188":"Massapa","1189":"Shangwe","1190":"Zumbo","1191":"Tete","1192":"Quelimane","1193":"Menabe","1194":"Besalampy","1195":"Mozambique","1196":"基尔瓦","1197":"Mzizima","1198":"Lindi","1199":"Bagamoyo","1200":"Tanga","1201":"Zanzibar","1202":"Mombasa","1203":"Malindi","1204":"Lamu","1205":"Mogadishu","1206":"Qardho","1207":"Ogaden","1208":"Degehabur","1209":"Berbera","1210":"Dawaro","1211":"哈勒尔","1212":"Zeila","1213":"Shewa","1214":"Wollo","1215":"Tajura","1216":"Tegali","1217":"Fazughli","1218":"Sidamo","1219":"Darfur","1220":"Bayuda","1221":"El Obeid","1222":"Gezira","1223":"Gojjam","1224":"Gonder","1225":"Butana","1226":"Beja","1227":"Aksum","1228":"Dongola","1229":"Berber","1230":"Massawa","1231":"Aswan","1232":"Suakin","1233":"Kharga","1234":"Qasr Ibrim","1235":"Guam","1236":"Rabaul","1237":"Hanuabada","1238":"Solomon Islands","1239":"Vanuatu","1240":"Hawaii","1241":"Kiribati","1242":"Viti Levu","1243":"Samoa","1244":"Tuamotu Islands","1245":"Manokwari","1246":"Waihopai","1247":"Corsica","1248":"Maldives","1249":"Yola","1273":"Taveta","1306":"Sao Tome","1318":"Spiš","1742":"Upper Guelders","1743":"Cambray","1744":"Antwerpen","1745":"Cantabria","1746":"Burgos","1747":"Caceres","1748":"Jaén","1749":"Cadiz","1750":"Alicante","1751":"Ceuta","1752":"Rzhev","1753":"Kostroma","1754":"Murom","1755":"Ustyug","1756":"Bessarabia","1757":"Oberpfalz","1758":"Hanover","1759":"Potsdam","1760":"Koblenz","1761":"Pfalz","1762":"Niederhessen","1763":"Niederlausitz","1764":"Burgas","1765":"Sofia","1766":"科索沃","1767":"Slavonia","1768":"Lienz","1769":"Görz","1770":"Manhartsberg","1771":"Erz","1772":"Pozsony","1773":"Achaea","1774":"Treviso","1775":"荷尔斯泰因 (基尔)","1776":"White Karelia","1777":"Kola","1778":"Kasimov","1780":"Komi","1792":"Merina","1800":"Lower Limpopo","1809":"Só'taeo'o","1813":"Saskatchewan","1815":"Pathein","1816":"北京","1817":"Nan","1818":"Chikuzen","1819":"Tosa","1820":"Awa","1821":"南京","1822":"苏州","1823":"Stung Treng","1824":"Wenzhou","1825":"Aki","1826":"Lika","1827":"Raska","1828":"Donji Kraji","1829":"Quanzhou","1830":"Tajima","1831":"Herzegovina","1832":"Yamato","1833":"Ji'an","1834":"Dorpat","1835":"Mino","1836":"Luoyang","1837":"Etchu","1838":"Hefei","1839":"Suruga","1840":"Guilin","1841":"玛丽安堡","1842":"Narva","1843":"Kozuke","1844":"Xiankhouang","1845":"Pyeongyang","1846":"Amasya","1847":"Shiribeshi","1848":"Hamid","1849":"Hama","1850":"Yaran","1851":"Coimbra","1852":"Tokachi","1853":"Kastoria","1854":"Jaffa","1855":"Sidon","1856":"Abkhazia","1857":"Lauenburg","1858":"Stettin","1859":"Chelmno","1860":"Norfolk","1861":"Derby","1862":"Cremona","1863":"Graz","1864":"Somogy","1865":"Ghent","1866":"Namur","1867":"Vaud","1868":"Augsburg","1869":"Zürich","1870":"St Gallen","1871":"Wallis","1872":"乌尔姆","1873":"Chur","1874":"Bremen","1875":"Cuneo","1876":"法兰克福","1877":"Charolais","1878":"Aachen","1879":"Alençon","1880":"Sundgau","1881":"St. Martin","1882":"Annaba","1901":"Mpangu","1925":"Tana","1930":"Åland","1931":"East Frisia","1933":"Bari","1934":"Lucania","1935":"Mitau","1936":"Kovno","1937":"Grodno","1938":"Wizna","1939":"Leczyca","1940":"Belz","1941":"Turov","1942":"Zhytomyr","1943":"Bratslav","1944":"Cherkasy","1945":"Severia","1946":"Satara","1947":"Gingee","1948":"Bidar","1949":"Penukonda","1951":"Hunyad","1952":"Maramaros","1953":"Szabolcs","1954":"Torontál","1955":"Kholmogory","1956":"Suzdal","1957":"Galich","1958":"Kargopol","1959":"Torzhok","1960":"Ostrov","1961":"Ladoga","1962":"Kudymkar","1963":"Cherdyn","1964":"Ust-Sysolsk","1965":"Buzuluk","1966":"Chelyaba","1967":"Khujand","1968":"Kulob","1969":"Sozak","1970":"Syghnak","1971":"Beljamen","1972":"Udmurtia","1973":"Urgench","1974":"Yedishkul","1978":"Shetland","1979":"Färöarna","1981":"Bornholm","1982":"Blekinge","1983":"Lolland","1984":"Nordjylland","1985":"Närke","1986":"New Caledonia","1987":"Society Islands","1988":"拉帕努伊","1989":"Tonga","1990":"Tuvalu","1991":"Gilbert Islands","1992":"Nauru","1993":"Marshall Islands","1994":"Wake","1995":"密克罗尼西亚","1996":"Palau","1997":"Midway","1998":"Christmas Island","1999":"Cocos Island","2002":"Galápagos Islands","2003":"Ktunaxa","2004":"Kainaa","2005":"Assapasca","2006":"Ashalaho","2007":"Sahnish","2008":"Sihasapa","2009":"Oglala","2010":"Pequot","2011":"Senedo","2012":"Ersegonteog","2013":"Allesikantekw","2014":"Natchitoches","2015":"Outchibou","2016":"Amahami","2017":"Matiyininiwak","2018":"Tsuu T'ina","2019":"Nimipu","2020":"Banakwut","2021":"Miwok","2022":"Haida","2023":"Munsee","2024":"Garoowe","2025":"South Georgia","2026":"坦焦尔","2027":"Arcot","2028":"Mahur","2029":"South Kanara","2030":"Goa","2031":"Morasanadu","2032":"Malenadu","2033":"Savanur","2034":"Pune","2035":"Gulbarga","2036":"Baglana","2037":"Warangal","2038":"Midnapore","2039":"Sunderbans","2040":"Sadiya","2041":"Manipur","2042":"Koch Hajo","2043":"Balasore","2044":"Bhagalpur","2045":"Rangpur","2046":"Nasirabad","2047":"Tirhut","2048":"Jeypore","2049":"Khurda","2050":"Chanda","2051":"Gohilvad","2052":"Halar","2053":"Patan","2054":"Ahmadabad","2055":"Gorakhpur","2056":"Rewakantha","2057":"Bhilsa","2058":"Mewar","2059":"Kalpi","2060":"Upper Doab","2061":"Katehar","2062":"Panipat","2063":"Etawah","2064":"Shekhawati","2065":"Bhattiana","2066":"Nagaur","2067":"Gorwar","2068":"Siwi","2069":"Kumaon","2070":"Chaubisi Rajya","2071":"Limbuwan","2072":"Bhakkar","2073":"Baltistan","2074":"Ladakh","2075":"多亚巴","2076":"Sialkot","2077":"Margalla","2078":"Bannu","2079":"Derajat","2080":"Srikakulam","2081":"Lakhnor","2082":"Raipur","2083":"Udayagiri","2084":"Konaseema","2085":"Tiruchirappalli","2086":"Cholistan","2087":"Ajmer","2088":"Umarkot","2089":"焦尔","2090":"Kurnool","2091":"Tripura","2092":"Mahadeo","2093":"Mandsaur","2094":"Bahreich","2095":"瓦拉纳西","2096":"Damin","2097":"Baghelkhand","2098":"Surguja","2099":"Kandy","2100":"Vanni","2101":"Tirunelveli","2102":"Urkan","2103":"Udi","2104":"Birija","2105":"Kuru","2106":"Furdan","2107":"Ningguta","2108":"Huncun","2109":"Boduna","2110":"Yehe","2111":"Hetu Ala","2112":"Andong","2113":"Gaizhou","2114":"Ereen","2115":"Chahar","2116":"Ih Huree","2117":"Zasagt","2118":"Urzhar","2119":"Chuguchak","2120":"Ili","2121":"Kuqa","2122":"Hami","2123":"Qakilik","2124":"Yarkand","2125":"Kochkor","2126":"Chuy","2127":"Yashilkul","2128":"Ngari","2130":"Nyingchi","2131":"Qamdo","2132":"Markam","2133":"Dege","2134":"Rebgong","2135":"Garze","2136":"Xuanhua","2137":"Daming","2138":"Wuding","2139":"Laizhou","2140":"兖州","2141":"Xuzhou","2142":"Huai'an","2143":"Fengyang","2144":"Fuyang","2145":"镇江","2146":"Ningguo","2147":"Huizhou","2148":"Shaoxin","2149":"Ningbo","2150":"Jinhua","2151":"Poyang","2152":"Jianning","2153":"Tingzhou","2154":"Kelang","2155":"Middag","2156":"Chaochow","2157":"Waichow","2158":"Shiukwan","2159":"Leichow","2160":"Ngaichow","2161":"Limchow","2162":"Ngchow","2163":"Liuzhou","2164":"Namning","2165":"Pu'er","2166":"Dehong","2167":"Lijiang","2168":"Bozhou","2169":"Langzhong","2170":"Songqu","2171":"Xiangyang","2172":"Jingzhou","2173":"Yuanling","2174":"Hengyang","2175":"Runing","2176":"Shangqiu","2177":"Ningwu","2178":"Lu'an","2179":"Yan'an","2180":"Tianshui","2181":"Pingliang","2182":"Liangzhou","2183":"Taozhou","2184":"Xining","2185":"Mergen","2186":"Iman","2187":"Sartu","2188":"Alchuka","2189":"Tsetserleg","2190":"Qaraqorum","2191":"Ejin","2192":"Korla","2193":"Govi","2195":"Adyghe","2196":"Guria","2197":"Kabardia","2198":"Khundzia","2199":"Tarki","2201":"Alania","2202":"Melikates","2203":"Kakheti","2204":"Kars","2205":"Nakhchivan","2206":"Urmia","2207":"Maragheh","2208":"Terek","2209":"Ilam","2210":"Kirmanshah","2211":"Ardalan","2212":"Zanjan","2213":"Qom","2214":"Golestan","2215":"Qazvin","2216":"Semnan","2217":"Yasuj","2218":"Shiraz","2219":"Bandar Langeh","2220":"巴姆","2221":"Mashhad","2222":"Ardakan","2223":"Larestan","2224":"Ferah","2225":"巴米扬","2226":"Jalalabad","2227":"Kunduz","2228":"Maymana","2229":"Bust","2230":"Chakhansur","2231":"Bela","2232":"Kharan","2233":"Chabahar","2234":"Rafsanjan","2235":"Sabzevar","2236":"Bojnord","2237":"Tekrur","2238":"Kantor","2239":"Siine","2240":"Galam","2241":"Beafada","2242":"Karou","2243":"Termes","2244":"Tagant","2245":"Wagadu","2246":"Baghena","2247":"Hodh","2248":"Do","2249":"Sibiridugu","2250":"Bendugu","2252":"Lobi","2253":"Gwiriko","2254":"Bonoman","2255":"Gyaaman","2256":"Dagbon","2257":"Denkyira","2258":"Cape Coast","2259":"Sah","2260":"Mema","2261":"Kala","2262":"Karabara","2263":"Haayre","2264":"Hombori","2265":"Liptako","2266":"Bilanga","2267":"Tenkodogo","2268":"Aribanda","2269":"Zarmaganda","2270":"Dallol","2271":"Azawagh","2272":"Azbin","2273":"Ader","2274":"Air","2275":"Tenere","2276":"Itesan","2277":"Kawar","2278":"Kebbi","2279":"Daura","2280":"Biram","2281":"Rano","2282":"Muniyo","2283":"Bedde","2284":"Manga","2285":"Marghi","2286":"Logone","2287":"Kotoko","2288":"Yao","2289":"Ondo","2290":"Ijebu","2291":"Ketu","2292":"Moshi","2293":"Yawuri","2294":"Warri","2295":"Atakora","2296":"Karasi","2297":"Saruhan","2298":"Tekke","2299":"Bolu","2300":"Bozok","2301":"Kayseri","2302":"Içel","2303":"Malatya","2304":"Canik","2305":"Erzincan","2306":"Mush","2307":"Van","2308":"Urfa","2309":"Sinjar","2310":"提克里特","2311":"Samawat","2312":"Wasit","2313":"安条克","2314":"Rahba","2315":"苏伊士","2316":"Al Gharbia","2317":"Minya","2318":"Bahiriya","2319":"Manfalut","2320":"Ras Gharib","2321":"Queseer","2322":"Wadi Halfa","2323":"Sahra an Nübyah","2324":"Halaib","2325":"Tarrana","2326":"Bardiyah","2327":"马安","2328":"Al Ula","2329":"Yanbu","2330":"Ma'din Sulaym","2331":"Jeddah","2332":"Turubah","2333":"Zufra","2335":"Dawasir","2336":"Aflaj","2337":"Buraydah","2338":"Hafar","2339":"Yabrin","2340":"Grane","2341":"Masirah","2342":"Wusta","2343":"Kathiri","2344":"Marib","2345":"Beihan","2346":"Jazan","2347":"Hofuf","2348":"Chios","2349":"Kizil-Su","2350":"Konjikala","2351":"Shekty","2352":"Alty-Kuduk","2353":"Tortkara","2354":"Shegendyk","2355":"Narym","2356":"Shymkent","2357":"Aksary","2358":"Altyn","2359":"Baganaly","2360":"Tobykty","2361":"Dzhaman-Kuduk","2362":"Gurganj","2363":"Atakent","2364":"Talas","2365":"Orda","2366":"Utva","2367":"Lower Yik","2368":"Karamegdan","2369":"Upper Ishim","2370":"Kungirot","2371":"Song La","2372":"Hai Phong","2373":"顺化","2374":"Kauthara","2375":"Tay Nguyen","2376":"Prek Russey","2377":"Teuk Khmao","2378":"Kratie","2379":"Battambang","2380":"Phnom Penh","2381":"Luang Namtha","2382":"Savanh Nakhone","2383":"Khukhanor Surin","2384":"Nong Khai","2385":"Nongbua Lamphu","2386":"Chaiyaphum","2387":"Phetchaburi","2388":"Phitsanulok","2389":"Phra Bang","2390":"Chaiya","2391":"Thalang","2392":"Selangor","2393":"Terengganu","2394":"Kedah","2395":"Hkamti Long","2396":"Mong Kawng","2397":"Tamanthi","2398":"Thaungdut","2399":"蒲甘","2400":"Hsipaw","2401":"Mong Pai","2402":"Sandoway","2403":"Moulmein","2404":"Mergui","2405":"Bender","2406":"Ingil","2407":"Pereyaslav","2408":"Yelets","2409":"Bahmut","2410":"Theodoro","2411":"Mansur","2412":"Kyzyl-Yar","2413":"Tyn","2414":"Azaraba","2415":"Etkara","2416":"Majar","2417":"Kuma","2418":"Ukek","2419":"Kanadey","2420":"Agyidel","2421":"Juketau","2422":"Veda-Suvar","2423":"Alatyr","2424":"Peremyshl","2427":"Ostyaki","2428":"Yugan","2429":"Agan","2430":"Baykha","2431":"Uchamin","2432":"Chulym","2433":"Vah","2434":"Barnaul","2435":"Nukhtui","2436":"Chuna","2437":"Seganka","2438":"Kharya","2439":"Yarmanka","2440":"Kagyrgyn","2441":"Iglino","2442":"Ust-Kut","2443":"Kan","2444":"巴什基尔","2445":"Mangazea","2446":"Chara","2447":"Matrega","2448":"Fezzan","2449":"Jufra","2450":"Ghadames","2451":"Thubaqt","2452":"Zuwarah","2453":"Sfax","2454":"Kef","2455":"Bizerte","2456":"Touggourt","2457":"Mzab","2458":"Hodna","2459":"Titteri","2460":"Saoura","2461":"Dahra","2462":"Ouarsenis","2463":"Kasdir","2464":"Ouarzazate","2465":"Oujda","2466":"Draa","2467":"Meknes","2468":"Tadla","2469":"Dukkala","2470":"Haha","2472":"Ouargla","2473":"Sousse","2474":"Tajarhi","2475":"Djado","2476":"Kuumeyay","2477":"Ukom'nom","2478":"Tachi","2479":"Maidu","2480":"Shasta","2481":"Maqlaqs","2482":"Kalapuya","2483":"Umatalum","2484":"Aqokulo","2485":"Kwaiailk","2486":"Mamatchatpam","2487":"Sqeliz","2488":"Palus","2489":"Boho'inee","2490":"Kusiutta","2491":"Hwalbay","2492":"Bedonkohe","2493":"Hopituh","2494":"Shiwinna","2495":"Aa'ku","2496":"Saldindé","2497":"Tsès Sembai","2498":"Tahuundé","2499":"Coahuilteco","2500":"Tel Kondaha","2501":"Piikani","2502":"Haaninin","2503":"Ashshipite","2504":"Eeelalapito","2505":"Tsetsehesahese","2506":"Kuccuntikka","2507":"Baachinena","2508":"Skiri","2509":"Utsetha","2510":"Hiraaca","2511":"Itscheabine","2512":"Wahpekute","2513":"Moingwena","2514":"Mishigamaw","2515":"Satuskhdin","2516":"Adai","2517":"Bdewekhantunwan","2518":"Noquet","2519":"Kilatika","2520":"Mengkonkia","2521":"Saginawe","2522":"Mascouten","2523":"Piankeshaw","2524":"Waapi-nipi","2525":"Chalahgawtha","2526":"Shatteras","2527":"Atali","2528":"Yazoo","2529":"Natchez","2530":"Taneks-Haya","2531":"Abihka","2532":"Mabila","2533":"Chatot","2534":"Yustaga","2535":"Calusa","2536":"Mayaimi","2537":"Ichisi","2538":"Ocute","2539":"Mocama","2540":"Etowah","2541":"Combahee","2542":"Cusabo","2543":"Waccamaw","2544":"Yadkin","2545":"Waxhaw","2546":"Chicora","2547":"Roanoke","2548":"Tutelo","2549":"Moratok","2550":"Rappahannock","2551":"Calicula","2552":"Manahoac","2553":"Patawomac","2554":"Nentego","2555":"Honniasont","2556":"Onojutta","2557":"Atrakwaye","2558":"Espachomy","2559":"Tekontaroken","2560":"Quiripi","2561":"Wampanoag","2562":"Penakuk","2563":"Missiasik","2564":"Sokoki","2565":"Kinnipekw","2566":"Peskotomuhkati","2567":"Tobique","2568":"Gespogoitnag","2569":"Eskikeogag","2570":"Wolastoqiyik","2571":"Madawaska","2572":"Sigenigteogag","2573":"Placentia","2574":"Sikumiut","2575":"Naskapi","2576":"Ekuanitshu","2577":"Pessamu","2578":"Notiskuan","2579":"Pekuakamiulnuatsh","2580":"Atikamekw","2581":"Timiskaming","2582":"Animouski","2583":"Kikonteku","2584":"Masoliantekw","2585":"Arendaronon","2586":"Tionontate","2587":"Odawa","2588":"Piscatang","2589":"Kesagami","2590":"Shaggami","2591":"Outoulibi","2592":"Maskekowak","2593":"Wappus","2594":"Quennebigonhelini","2595":"Kes-ye-hot'inne","2596":"Mahmikiwiniyak","2597":"Sipiwininiwak","2598":"Ye Xa Yabine","2599":"Ayabaskawiiniwak","2600":"Nihithawak","2601":"Dane-zaa","2602":"Siksikawa","2603":"Tsek'ene","2604":"Dakelh","2605":"Secwepemc","2606":"Tsilhoqot'in","2607":"Syilkx","2609":"Nisga'a","2610":"Heiltsuk","2611":"Kodiak","2612":"Eyak","2613":"Sitka","2614":"Cotoname","2615":"Guamares","2616":"Seri","2617":"Huichol","2618":"Toboso","2619":"Laguneros","2620":"Nakipa","2621":"Tizapan","2622":"Cuitzeo","2623":"Cutzamala","2624":"帕茨夸罗","2625":"Hinonoeino","2626":"Tullucan","2627":"Cihuatlan","2628":"Tepeacac","2629":"Coyolapan","2630":"Tochtepec","2631":"Mixe","2632":"Xicallanco","2633":"Ceh Pech","2634":"Uaymil","2635":"Lacandon","2636":"Chacujal","2637":"Chortli","2638":"Xoconochco","2639":"Raritan","2640":"Lenca","2641":"Tziccoac","2642":"Metztitlan","2643":"Apatzingan","2644":"Cholula","2645":"Teloloapan","2646":"Coixtlahuacan","2647":"Cuetlaxtlan","2648":"Yopitzinco","2649":"Tehuantepec","2650":"Champutun","2651":"Ah Canul","2652":"Ecab","2653":"Iximché","2654":"Baracoa","2655":"Bayamo","2656":"Camaguey","2657":"Colima","2658":"Maguana","2659":"Magua","2660":"Managua","2661":"Uluas","2662":"Olancho","2663":"Nicoya","2664":"Veraguas","2665":"Eyeish","2666":"Tuintsundé","2667":"Cacaxtes","2668":"Borrado","2669":"Hasinai","2670":"Tahontaenrat","2671":"Missisage","2672":"Kitkehaki","2673":"Pasai","2674":"Peureulak","2675":"Rokan","2676":"Indragiri","2677":"Jambi","2678":"Bangka","2679":"Belitung","2680":"Muko-Muko","2681":"Pagarruyung","2682":"Pariaman","2683":"Mentawai","2684":"Nias","2685":"Gayo","2686":"Bintan","2687":"Pakuan","2688":"Sumedang","2689":"Pekalongan","2690":"哥打格德","2691":"Kediri","2692":"Madura","2693":"Lombok","2694":"Gangneung","2695":"East Timor","2696":"Yamdena","2697":"Tondo","2698":"Pangasinan","2699":"Bikol","2700":"Panay","2701":"Tagloc","2702":"Butuan","2703":"Lehad Datu","2704":"Sibu","2705":"Sigalang","2706":"Katapang","2707":"Barito","2708":"Sampit","2709":"Tarakan","2710":"Sambaliung","2711":"Bulungan","2712":"Samarinda","2713":"Gorontalo","2714":"Palu","2715":"Palopo","2716":"Buton","2717":"Sula","2718":"Fak-Fak","2719":"Madang","2720":"Lae","2721":"Kerema","2722":"Daru","2723":"Yos Sudarso","2724":"Asmat","2725":"Aru","2726":"Malgana","2727":"Minang","2728":"Tiwi","2729":"Yolngu","2730":"Awngthim","2731":"Guugu Yimithirr","2732":"Wulgurukaba","2733":"Baiali","2734":"Yuin","2735":"Gunditjmara","2736":"Nukunu","2737":"Ahuriri","2738":"Waitaha","2739":"Kirikiriroa","2741":"Jeju","2742":"Yukjin","2743":"Gyeongseong","2744":"Yeongbyeon","2745":"Gyeongju","2746":"Vidin","2747":"Khara Narin Ula","2748":"Jianchang","2749":"Tikhvin","2750":"Plovdiv","2751":"Cuenca","2752":"Romsdal","2753":"Narbonne","2754":"拉曼查","2755":"Soria","2756":"Welayta","2757":"Kaffa","2758":"Illubabor","2759":"Gambela","2760":"Hadiya","2761":"Arsi","2762":"Damot","2763":"Asosa","2764":"Ausa","2765":"Assab","2766":"Mendefera","2767":"Enderta","2768":"Angot","2769":"拉斯塔","2770":"Agew","2771":"Semien","2772":"Dembiya","2773":"Mora","2774":"Kismayo","2775":"Merca","2776":"Afgooye","2777":"Bardera","2778":"Werder","2779":"Afder","2780":"Beledweyne","2781":"Gedo","2782":"Warsheikh","2783":"Hobyo","2784":"Galkayo","2785":"El Buur","2786":"Bosaso","2787":"Hamasien","2788":"Hafun","2789":"Las Khorey","2790":"Sanaag","2791":"Ankober","2792":"Togdheer","2793":"Hargeisa","2794":"Barawa","2795":"Meregh","2796":"Pate","2797":"Shendy","2798":"Soba","2799":"Sennar","2800":"Kosti","2801":"Medwa","2802":"Kobbe","2803":"Orinoco Delta","2804":"Guasipati","2805":"Uyapari","2806":"Guajira","2807":"Altagracia","2808":"Coro","2809":"Llanos","2810":"Apure","2811":"Atabapo","2812":"Pore","2813":"Merida","2814":"Meta","2815":"Puerto Carreno","2816":"Guaviare","2817":"Neiva","2818":"Popayan","2819":"Darien","2820":"Esmeraldas","2821":"Piwra","2822":"Tucume","2823":"Moyobamba","2824":"Wankapampa","2825":"Pisqupampa","2826":"Chimbote","2827":"Huaraz","2828":"Camana","2829":"Ayaviri","2830":"Quero","2831":"蒂亚瓦纳科","2832":"San Joaquin","2833":"Madre de Dios","2834":"Santa Cruz de la Sierra","2835":"Sucre","2836":"Tucuman","2837":"Santa Catalina","2838":"Tarija","2839":"Puna de Atacama","2840":"Calama","2841":"Antofagasta","2842":"Santiago del Estero","2843":"La Rioja","2844":"Chepes","2845":"San Juan","2846":"Quisquisacate","2847":"San Luis","2848":"Santa Fe","2849":"Rosario","2850":"Montevideo","2851":"Colonia","2852":"Salto","2853":"Yareyu","2854":"Chaco Central","2855":"Misiones","2856":"Highveld","2857":"Rio Grande do Sul","2858":"Santiago","2859":"Itapúa","2860":"Querandi","2861":"Sauce","2862":"Coquimbo","2863":"Rio Negro","2864":"Senqu","2865":"Puelches","2866":"Olavarria","2867":"Chanar","2868":"San Antonio","2869":"Florida Blanca","2870":"Tehuelmapu","2871":"Poya","2872":"Chiquiyami","2873":"Chiloe","2874":"Aysen","2875":"Chubut","2876":"Teush","2877":"Mendoza","2878":"Matara","2879":"Santa Tecla","2880":"Griqualand","2881":"Corumba","2882":"Fuerte Borbon","2883":"Melodia","2884":"Povos das Missoes","2885":"Barra","2886":"Parnaiba","2887":"Santa Catarina","2888":"Cuiaba","2889":"Rio Branco","2890":"Marajó","2891":"Santo Antonio da Manga","2892":"Araxas","2893":"Ofaie","2894":"Sao Joao del Rei","2895":"Castro","2896":"Campinas","2897":"Araraquara","2898":"Serro","2899":"Vila Rica","2900":"Guapore","2901":"Cerejeiras","2902":"Vila Bela","2903":"Caceres","2904":"Diamantino","2905":"Rio Das Mortes","2906":"Ipora","2907":"Vila Boa","2908":"Arrial dos Couros","2909":"Conceicao","2910":"Pontal","2911":"Natividad","2912":"Sergipe","2913":"Jeremoabo","2914":"Inhambupe","2915":"Pambu","2916":"Rio Contas","2917":"Paratinga","2918":"Campo Largo","2919":"Luziana","2920":"Coxim","2921":"Alagoas","2922":"Borborema","2923":"Pastos Bons","2924":"Timon","2925":"Parnagua","2926":"Grajau","2927":"Alcantara","2928":"Tucurui","2929":"Para","2930":"Santarem","2931":"Pirara","2932":"Waddai","2933":"Barcelos","2934":"Manaus","2935":"Muturu","2937":"Suriname","2938":"Oiapoque","2939":"Zaraza","2940":"Chichas","2941":"Choquechaca","2942":"Charcas","2943":"Chachapoyas","2944":"Ucayali","2945":"Yurimaguas","2946":"Quillacas","2947":"Macaya","2948":"Matamba","2949":"Mbata","2950":"Buhera","2951":"Manikya","2952":"Madanda","2954":"Djerba","2955":"Ingolstadt","2956":"Straubing","2957":"Regensburg","2958":"Osterode","2959":"Tarnow","2960":"Nowy Sacz","2961":"Lwow","2962":"Rowne","2963":"Notec","2964":"Altmark","2965":"Vogtland","2966":"Glogau","2967":"Eger","2968":"Budejovice","2969":"Sternberg","2970":"Hradecko","2971":"Hoya","2972":"Paderborn","2973":"Meppen","2974":"Loon","2975":"Kleves","2976":"Perugia","2977":"Urbino","2978":"Arezzo","2979":"Novara","2980":"Lucca","2981":"Montferrat","2982":"Syracuse","2983":"Salerno","2984":"Cosenza","2985":"Capitanata","2986":"Cagliari","2987":"Urgell","2988":"Tarragona","2989":"Rioja","2990":"Teruel","2991":"Forcalquier","2992":"Albenga","2993":"Uckermark","2994":"Wolgast","2995":"Stolp","2996":"Wismar","2997":"Tuchola","2998":"Buzau","2999":"霍尔木兹","3000":"Nis","3001":"Skopje","3002":"Visoki","3003":"Euboea","4020":"Comoros","4021":"Antankara","4022":"Iboina","4023":"Tsimihety","4024":"Maroantsetra","4025":"Vatomandry","4026":"Antemoro","4027":"Betsileo","4028":"Mahafaly","4029":"Antanosy","4030":"Bara","4031":"Antsalova","4032":"Fiherana","4033":"Al Qadarif","4034":"Makua","4035":"Ngindo","4036":"Wayao","4037":"Katsekera","4038":"Lolo","4039":"Lundu","4040":"Kalonga","4041":"Kinga","4042":"Makonde","4043":"Phangwa","4044":"Ngonde","4045":"Tumbuka","4046":"Lala","4047":"Nsenga","4048":"Lomwe","4049":"Ibo","4050":"Luangwa","4051":"Ewaso Ngiro","4052":"Dawa","4053":"Turkana","4054":"Kuria","4055":"Shamba","4056":"Gogo","4057":"Nyatura","4058":"Zigua","4059":"Shaga","4060":"Kikuyu","4061":"Buzinza","4062":"Busoga","4063":"Karagwe","4064":"Buganda","4065":"Bunyoro","4066":"Nkore","4067":"Nduga","4068":"Bafuriru","4069":"Bushubi","4070":"Nkoma","4071":"Buyogoma","4072":"Ruguru","4073":"Hehe","4074":"Pubungo","4075":"Lango","4076":"Muhambwe","4077":"Rukwa","4078":"Mayumba","4079":"Ngoyo","4080":"Soyo","4081":"Songo","4082":"Kasanje","4083":"Shinje","4084":"Malem","4085":"Yaka","4086":"Nunu","4087":"Kumbana","4088":"Munene","4089":"Kuba","4090":"Songye","4091":"Mpasu","4092":"Rund","4093":"Lwena","4094":"Chokwe","4095":"Ishindi","4096":"Kalundwe","4097":"Luba","4098":"Upemba","4099":"Hemba","4100":"Luapula","4101":"Lualaba","4102":"Bemba","4103":"Tabwa","4104":"Lamba","4105":"Kusu","4106":"Lenje","4107":"Kanongesha","4108":"Kaonde","4109":"Lega","4110":"Sutherland","4111":"Saintonge","4112":"Quercy","4113":"Rovaniemi","4114":"Jokkmokk","4115":"Mazyr","4116":"Oka","4117":"Bezhetsk","4118":"Cork","4119":"Sligo","4120":"Kildare","4121":"Ulster","4122":"Shenkursk","4123":"Pirkanmaa","4124":"Karelia","4125":"Szolnok","4126":"Bacs","4127":"Turda","4128":"国王属地","4129":"Ust-Vym","4130":"Somerset","4131":"Mutsu","4141":"迪特马尔申","4142":"Østjylland","4143":"Smålenene","4144":"布拉茨堡","4145":"Agdesiden","4147":"Rostov","4148":"Luki","4149":"Kolding","4150":"Évora","4151":"Enare","4152":"Kainuu","4158":"Janjiro","4163":"Elfsborg","4164":"Dal","4165":"Göinge","4166":"Tiohärad","4171":"Abarquh","4173":"Syrmia","4174":"Durrës","4175":"Lezhë","4176":"Branicevo","4180":"Hyuga","4181":"Higo","4182":"Hizen","4183":"Iwami","4184":"Bizen","4185":"Tango","4186":"Iyo","4187":"Kii","4188":"Shinano","4189":"Sagami","4190":"Shimousa","4191":"Shimotsuke","4192":"Ugo","4193":"Oshima","4194":"Yongping","4195":"Zhending","4196":"Haizhou","4197":"Huangzhou","4198":"Fengxiang","4199":"Tongren","4200":"Hulan","4201":"Jianzhou","4202":"Taining","4203":"Ju Ud","4204":"Anding","4205":"Nagchu","4206":"Balikul","4207":"Turpan","4208":"Qurqara-usu","4209":"Maralbexi","4210":"Yangi Hissar","4211":"Dazhou","4212":"Jiazhou","4213":"Luzhou","4214":"Kalar","4215":"Fudali","4216":"Ulch","4217":"Pijin","4218":"Buteha","4219":"Bayan Tumen","4220":"Khiagt","4221":"Dundgovi","4222":"Ulaangom","4223":"Hetao","4227":"Jinju","4228":"Naju","4229":"Chungju","4230":"Suwon","4231":"Haeju","4232":"Ganggye","4236":"Trencin","4237":"Olomouc","4238":"Liegnitz","4239":"Belgrade","4240":"Fejér","4241":"Wenden","4242":"Ula","4243":"Toropets","4244":"Trubchevsk","4245":"Vyazma","4246":"Mstislav","4247":"Owrucz","4248":"Kashin","4249":"Zubtsov","4250":"Mologa","4251":"Mozhaisk","4252":"Kolomna","4253":"Yuriev","4254":"Starodub","4255":"Pronsk","4256":"Solvychegodsk","4257":"Mezen","4258":"Onega","4259":"Velsk","4260":"Vyshny Volochyok","4261":"Ustyuzhna","4262":"Totma","4263":"Sol Galitskaya","4264":"Tetyushi","4265":"Ar-Chally","4266":"Izhkar","4267":"Bolgar","4268":"Aqabah","4269":"Al Wajh","4270":"Azraq","4271":"Suwayda","4272":"Al Jawf","4273":"Al-Kariatan","4274":"Sudayr","4275":"Al-Yamamah","4277":"Taif","4278":"Qunfudhah","4279":"Zabid","4280":"Taiz","4281":"Dhamar","4282":"Sahda","4283":"Shihr","4284":"Al Ghaydah","4285":"Baraimi","4286":"Ash Sharqiyah","4287":"Ibra","4288":"Shatt","4289":"Shushtar","4290":"Hoveyzeh","4291":"Qazaniya","4292":"Mardin","4293":"Arbil","4294":"Sulimaniyeh","4295":"Hisn Kayfa","4296":"Bitlis","4297":"Homs","4298":"Ayntab","4299":"Shamakhi","4300":"Mianeh","4301":"Kartli","4302":"Bayazid","4303":"Oltu","4304":"Khoy","4305":"Shaki","4306":"Lakia","4307":"Aksaray","4308":"Denizli","4309":"Aydin","4310":"迪夫里伊","4311":"Karahisar","4312":"Sultanönü","4313":"Kangiri","4314":"Kirshehir","4315":"Tokat","4316":"东部省","4317":"Buhaira","4318":"Atfih","4319":"Isna","4320":"Girga","4323":"Farafreh","4324":"Ghuriyan","4325":"Sarakhs","4326":"Nishapur","4327":"Jask","4329":"Fasa","4330":"Darab","4331":"Kazerun","4332":"Siraf","4334":"Tabas","4335":"Kashan","4336":"Tun","4337":"Savah","4338":"Soltanieh","4339":"Rasht","4340":"Astara","4341":"Sari","4342":"Malamir","4343":"Termez","4344":"Kish","4345":"Saidabad","4348":"Ifugao","4349":"Laguna","4350":"Mindoro","4351":"Buglas","4352":"Cebu","4353":"Leyte","4354":"Zamboanga","4355":"Caraga","4356":"Taytay","4359":"Ise","4360":"Mikawa","4361":"Roxburghshire","4362":"Dumfries","4363":"Argyll","4364":"Inner Hebrides","4365":"Mann","4366":"Montgomery","4367":"Hull","4368":"Scarborough","4369":"Carmarthen","4370":"Bedfordshire","4371":"Sussex","4372":"Coventry","4373":"Devon","4374":"Dorset","4375":"Chester","4376":"Leicester","4377":"Ormond","4378":"Desmond","4379":"Midlands","4380":"Donegal","4381":"Oversticht","4382":"Groningen","4383":"Den Haag","4384":"Rennais","4385":"Cotentin","4386":"Bas-Poitou","4387":"Angoumois","4388":"Chartres","4389":"Touraine","4390":"Troyes","4391":"Vivarais","4392":"Auxerrois","4393":"Tabayin","4394":"Salin","4395":"Yamethin","4396":"Prome","4397":"Yawnghwe","4398":"Mawkmai","4399":"大光","4404":"Minsin","4405":"Katha","4406":"Mong Kung","4407":"Ruhunu","4408":"Salavata","4409":"Trincomale","4410":"Kumari","4411":"Samana","4412":"Dindigul","4413":"Cannanore","4414":"Salem","4415":"Negapatam","4416":"Tranqebar","4417":"Kanchipuram","4418":"Nellore","4419":"Adanki","4420":"Chandragiri","4421":"塞林伽巴丹","4422":"Sira","4423":"Gutti","4424":"Adavani","4425":"Kondavidu","4426":"Chitradurg","4427":"Honnavara","4428":"Mudgal","4429":"Rajapur","4430":"Daman","4431":"Kolhapur","4432":"Junir","4433":"Nasik","4434":"Dharangaon","4435":"Sholhapur","4436":"Devarakonda","4437":"Paithre","4438":"Nander","4439":"Khamammet","4440":"Narayanpur","4441":"Ganjam","4442":"Washim","4443":"Karanja","4444":"Manidurg","4445":"Kanker","4446":"Kalahandi","4447":"Patna","4448":"Parlakhimedi","4449":"Jammu","4450":"Mayurbhanj","4451":"Sonpur","4452":"Ratanpur","4453":"Thalner","4454":"Porbandar","4455":"Diu","4456":"Jhalavad","4457":"Khambhat","4458":"Narbada","4459":"Saugor","4460":"Handia","4461":"Ujjain","4462":"Vagad","4463":"Bhatnair","4464":"Bundi","4465":"Ranthambore","4466":"马霍巴","4467":"Kalinjar","4468":"Bandogarh","4469":"Rohtasgarh","4470":"Soumelpur","4471":"Bishnupur","4472":"Monghyr","4473":"Chakla","4474":"Sonargaon","4475":"Fathabad","4476":"Nadia","4477":"Satgaon","4478":"Haibatnagar","4479":"Goraghat","4480":"Mahikantha","4481":"Punakha","4482":"Sikkim","4483":"Morang","4484":"Makwanpur","4485":"Palpa","4486":"Purnia","4487":"Saran","4488":"Champaran","4489":"Hajipur","4490":"Ghazipur","4491":"Dang","4492":"Doti","4493":"Sirmur","4494":"Khairabad","4495":"Feyzabad","4496":"Kora","4497":"Kannauj","4498":"Sambhal","4499":"Bareily","4500":"Bharatpur","4501":"Bhilwara","4502":"Merta","4503":"Mansura","4504":"Nasirpur","4505":"Khairpur","4506":"Barmer","4507":"Churu","4508":"Bahawalpur","4509":"Karor","4510":"Shorkot","4511":"Bhera","4512":"Bharuch","4513":"Dipalpur","4514":"Sakya","4515":"Gyirong","4516":"Purang","4517":"Nedong","4518":"Tsurphu","4519":"Damxung","4520":"Rutog","4521":"Skardu","4523":"Inowroclaw","4524":"Dobrzyn","4525":"Rawa","4526":"Gniezno","4527":"Checiny","4528":"Kujawy","4529":"Iasi","4530":"Birlad","4531":"Giurgiu","4532":"Severin","4533":"Wielun","4534":"Upita","4535":"Wilkimierz","4536":"Lida","4537":"Nowogrodek","4538":"Chelm","4539":"Kremenets","4540":"Winnica","4541":"Drohobycz","4542":"Lubnie","4543":"Rylsk","4544":"Bobrujsk","4545":"Sluck","4546":"Málaga","4547":"Albacete","4548":"Huelva","4549":"Xàtiva","4550":"Castelló","4551":"Ávila","4552":"Palencia","4553":"Zamora","4554":"Lugo","4555":"Pontevedra","4556":"Aveiro","4557":"Calatayud","4558":"Orense","4559":"Minorca","4560":"Ibiza","4561":"Tétouan","4562":"Mers el Kebir","4563":"Salé","4564":"Anfa","4565":"Tenerife","4566":"凯鲁万","4567":"Sabha","4568":"代姆纳特","4570":"Texcoco","4571":"Tlacopan","4572":"Malinalco","4573":"Acambaro","4574":"Ihuatzio","4575":"Puruaran","4576":"Amaxocotlan","4577":"Tohono","4578":"Tzapotzingo","4579":"Sayula","4580":"Tecoman","4581":"Yohualtepec","4582":"Teotitlan","4583":"Xocotla","4584":"Mitla","4585":"Tzotzil","4586":"Jakaltek","4587":"Qumarkaj","4588":"Kobox","4589":"Moran","4590":"Xiu","4591":"Chikinchel","4592":"Ulva","4593":"Xicaque","4594":"Tzul","4595":"Guaymi","4596":"Kuna","4597":"Talamanca","4598":"Cuauhtochco","4599":"Sinu","4600":"Magangué","4601":"Chimila","4602":"Motilones","4603":"Moniquira","4604":"Pastos","4605":"Putumayos","4606":"Chichitames","4607":"Pijaos","4608":"Achaguas","4609":"Variquicimeto","4610":"Yukpa","4611":"Wayuu","4612":"Tacarigua","4613":"Guanaguanare","4614":"Tuneo","4615":"Guanipa","4616":"Anzoategui","4617":"Guaju","4618":"Yaquimo","4619":"Marien","4620":"Ciguayo","4621":"Higuey","4622":"Canimar","4623":"Escambrey","4624":"Guane","4625":"Mayaca","4626":"Potano","4627":"塔努","4628":"Nitahendé","4629":"Ndawe Qoha","4630":"Natahéndé","4631":"Naflat","4632":"Tsi'ya","4633":"Sobaipuri","4634":"Tsék'aadn","4635":"Taaqtam","4636":"Choinumni","4637":"Ohlone","4638":"Wint'uh","4639":"Paipai","4640":"Tecpatitlan","4641":"Xilotepec","4642":"Pame","4643":"Xiconaque","4644":"Jocome","4645":"Xochipillan","4646":"Tarahumara","4647":"Xecora","4648":"Acaxee","4649":"Mayo","4650":"Opata","4651":"Tsushima","4652":"Haicheng","4653":"Maolian","4654":"Fu'erhe","4655":"Shilimian","4656":"Wolanhe","4658":"Nangha'er","4659":"Tulutingshan","4660":"Tunhe","4661":"Edala","4662":"Halacha","4663":"Hurha","4664":"Oroqen","4665":"West Buteha","4666":"Barag","4667":"Bayan-Uul","4668":"Orkhon","4669":"Sainshand","4670":"Urad","4671":"Kalgan","4672":"Josutu","4673":"Ujimqin","4674":"Korchin","4675":"Bayisingtu","4676":"Badain Jaran","4677":"Noyon","4678":"Sain Noyon","4679":"Khovsgol","4680":"Zakhchin","4681":"Olgii","4682":"Monkhkhairkhan","4683":"Altay","4684":"Dzhemenika","4685":"Karagandy","4686":"Ekibastuz","4687":"Imakia","4688":"Baraba","4689":"Om","4690":"Ishim","4691":"As","4692":"Turgay","4693":"Keriya","4694":"Foix","4695":"Carcassonne","4696":"Toulon","4697":"La Marche","4698":"Cephalonia","4699":"Arta","4700":"Lesbos","4701":"Corinth","4702":"Siroz","4703":"克斯滕迪尔","4704":"Tirnovo","4705":"Gumulcine","4706":"Tolcu","4707":"Wasserburg","4708":"Freising","4709":"Passau","4710":"Bregenz","4711":"Donauwörth","4712":"Constance","4713":"Urach","4714":"Durlach","4715":"Rothenburg","4716":"Coburg","4717":"Bayreuth","4718":"Aschaffenburg","4719":"Bresse","4720":"Geneva","4721":"Fribourg","4722":"Illanz","4723":"Opole","4724":"Pardubice","4725":"Jindrichuv Hradec","4726":"Ostrava","4727":"Saluzzo","4728":"Pavia","4729":"Padova","4730":"Bologna","4731":"Spoleto","4732":"Terracina","4733":"Molise","4734":"Avellino","4735":"Arborea","4736":"Trapani","4737":"Girgenti","4738":"Trieste","4739":"Bergamo","4740":"Como","4741":"Halle","4742":"Goslar","4743":"Weimar","4744":"Zwickau","4745":"Rügen","4746":"Stargard","4747":"Dramburg","4748":"Brandenburg","4749":"Neubrandenburg","4750":"Krujë","4751":"Cilli","4752":"Rijeka","4753":"Zadar","4754":"Kotor","4755":"Podrinje","4756":"Bjelovar","4757":"Kolubara","4758":"Etschtal","4759":"Oberkärnten","4760":"Innbaiern","4761":"Traungau","4762":"Wienerwald","4764":"Salins","4765":"Mulhouse","4766":"Verdun","4767":"Zweibrücken","4768":"Jülich","4769":"Lille","4770":"Den Bosch","4771":"Verden","4772":"Celle","4773":"Göttingen","4774":"Fulda","4775":"Ravensberg","4776":"Blois","4777":"Forez","4778":"Görlitz","4779":"Gallipoli","4780":"Ohrid","4781":"Transvaal","4782":"Tswana","4783":"Swazi","4784":"Upper Limpopo","4785":"Sheffield","4786":"Prignitz","4787":"Ribatejo","4788":"Plasencia","4789":"Segovia","4790":"Pangguyanan","4791":"Cirebon","4792":"Kendal","4793":"Pajang","4794":"Malang","4795":"Bone","4796":"Kendari","4797":"Soppeng","4798":"Wajo","4799":"Sangkulirang","4800":"Paser","4801":"Batulican","4802":"Pontianak","4803":"Meliau","4804":"Kuching","4805":"Bintulu","4806":"Kapit","4809":"Langkat","4810":"Deli","4811":"Barus","4812":"Gerik","4813":"Penang","4814":"Semantan","4815":"Singapura","4816":"Rengat","4817":"Padang","4818":"Indrapura","4819":"Quang Ninh","4820":"Hung Hoa","4821":"Nghe An","4822":"Amaravati","4823":"Jarai","4824":"Rhade","4825":"Pursat","4826":"Kampot","4827":"Kampom Pous Thom","4828":"Preah Vihear","4829":"Raung Dapey","4830":"Rayong","4831":"曼谷","4832":"Lavo","4833":"Phetchabun","4834":"Suphanburi","4835":"Kanchanburi","4836":"Si Thep","4837":"Muang Ngoi","4838":"Roi Et","4839":"Champasak","4840":"Xekong","4841":"Lamphun","4842":"Lampang","4845":"Mamuju","4846":"Woolna","4847":"Yunawa","4848":"Mingin","4849":"Kurtjar","4850":"Biri","4851":"Gureng","4852":"Wuli-Wuli","4853":"Bidjara","4854":"Badtjala","4855":"Yiman","4856":"Barunggam","4857":"Bundjalung","4858":"Tharawal","4859":"Gundungurra","4860":"Dharug","4861":"Waveroo","4862":"Ngadjuri","4863":"Nyaki-Nyaki","4864":"Yuat","4865":"Kurrama","4866":"Mangala","4867":"Wunambul","4868":"Pyemmairrener","4869":"Peerapper","4871":"Cowasuk","4872":"Wenrohonon","4873":"Pegwaki","4874":"Westenhuck","4875":"Welhikhane","4876":"Scahentowanen","4877":"Nottoway","4878":"Eno","4879":"Kituwah","4880":"Combahee","4881":"Sawokli","4882":"Etali","4883":"Napochi","4884":"Houma","4885":"Avoyel","4886":"Nasoni","4887":"Cochati","4888":"Tatteroa","4889":"Mohetan","4890":"Kichessipirini","4891":"Piktuk","4892":"Iroquet","4893":"Nebesek","4894":"Ottagotouemin","4895":"Batiscan","4896":"Meductic","4897":"Keinouche","4898":"Noquet","4899":"Mamaceqtaw","4900":"Otoe","4901":"Saone","4902":"Makandwewin","4903":"Chinko","4904":"Espeminkia","4905":"Tapouaro","4906":"Coiracoentanon","4907":"Mosopelea","4908":"Tawehash","4909":"Kitsash","4910":"Tawakoni","4911":"Nabaydacu","4912":"Kaniatarowanen","4913":"Aniyutsi","4914":"Neozho","4915":"Pitahawirata","4916":"Panka","4917":"Selis","4918":"Hunkpapha","4919":"Sihabi","4920":"Wadopabina","4921":"Kuttawa","4922":"Pepikokia","4923":"Pacaha","4934":"Maui","4935":"Oahu","4936":"Kauai","4937":"Lau","4938":"Vanua Levu","4939":"Te Moana-a-Toi"});
    const COMBO_PRESETS = __D.COMBO_PRESETS;
    const NATION_RISE_PRESETS = __D.NATION_RISE_PRESETS;
    const STYLE_CONFIG = {
        type: {
            monarch: {
                label: '君主',
                icon: '#i-crown',
                colorClass: 'c-monarch',
                bgClass: 'bg-monarch'
            },
            army: {
                label: '陆军',
                icon: '#i-sword',
                colorClass: 'c-army',
                bgClass: 'bg-army'
            },
            navy: {
                label: '海军',
                icon: '#i-ship',
                colorClass: 'c-navy',
                bgClass: 'bg-navy'
            },
            religion: {
                label: '转教',
                icon: '#i-book',
                colorClass: 'c-religion',
                bgClass: 'bg-religion'
            },
            magic: {
                label: '魔法',
                icon: '#i-magic',
                colorClass: 'c-magic',
                bgClass: 'bg-magic'
            },
            resource: {
                label: '资源',
                icon: '#i-coin',
                colorClass: 'c-resource',
                bgClass: 'bg-resource'
            },
            breakthrough: {
                label: '破局',
                icon: '#i-flash',
                colorClass: 'c-breakthrough',
                bgClass: 'bg-breakthrough'
            },
            custom: {
                label: '自定',
                icon: '#i-plus',
                colorClass: 'c-custom',
                bgClass: 'bg-custom'
            },
            ev_army: {
                label: '陆军',
                icon: '#i-sword',
                colorClass: 'c-army',
                bgClass: 'bg-army'
            },
            ev_navy: {
                label: '海军',
                icon: '#i-ship',
                colorClass: 'c-navy',
                bgClass: 'bg-navy'
            },
            ev_idea_mil: {
                label: '军理',
                icon: '#i-sword',
                colorClass: 'c-army',
                bgClass: 'bg-army'
            },
            ev_idea_adm: {
                label: '政理',
                icon: '#i-book',
                colorClass: 'c-magic',
                bgClass: 'bg-magic'
            },
            ev_core: {
                label: '造核',
                icon: '#i-focus',
                colorClass: 'c-breakthrough',
                bgClass: 'bg-breakthrough'
            },
            ev_diplo: {
                label: '外交',
                icon: '#i-link',
                colorClass: 'c-navy',
                bgClass: 'bg-navy'
            },
            ev_hre_rev: {
                label: '神革',
                icon: '#i-castle',
                colorClass: 'c-breakthrough',
                bgClass: 'bg-breakthrough'
            },
            ev_gov: {
                label: '政体',
                icon: '#i-flag',
                colorClass: 'c-magic',
                bgClass: 'bg-magic'
            },
            ev_econ: {
                label: '经济',
                icon: '#i-coin',
                colorClass: 'c-resource',
                bgClass: 'bg-resource'
            },
            ev_estate: {
                label: '阶层',
                icon: '#i-list',
                colorClass: 'c-monarch',
                bgClass: 'bg-monarch'
            },
            ev_ruler: {
                label: '朝代',
                icon: '#i-crown',
                colorClass: 'c-monarch',
                bgClass: 'bg-monarch'
            },
            ev_consort: {
                label: '配偶',
                icon: '#i-star',
                colorClass: 'c-custom',
                bgClass: 'bg-custom'
            },
            ev_trait: {
                label: '特质',
                icon: '#i-magic',
                colorClass: 'c-magic',
                bgClass: 'bg-magic'
            },
            ev_women: {
                label: '女性',
                icon: '#i-award',
                colorClass: 'c-custom',
                bgClass: 'bg-custom'
            },
            ev_advisor: {
                label: '顾问',
                icon: '#i-award',
                colorClass: 'c-resource',
                bgClass: 'bg-resource'
            },
            ev_price: {
                label: '物价',
                icon: '#i-coin',
                colorClass: 'c-pos',
                bgClass: 'bg-pos'
            },
            ev_goods: {
                label: '特产',
                icon: '#i-coin',
                colorClass: 'c-resource',
                bgClass: 'bg-resource'
            },
            ev_eu_west: {
                label: '西欧',
                icon: '#i-flag',
                colorClass: 'c-navy',
                bgClass: 'bg-navy'
            },
            ev_eu_hre: {
                label: '德意',
                icon: '#i-castle',
                colorClass: 'c-breakthrough',
                bgClass: 'bg-breakthrough'
            },
            ev_eu_east: {
                label: '东欧',
                icon: '#i-flag',
                colorClass: 'c-religion',
                bgClass: 'bg-religion'
            },
            ev_mena: {
                label: '中东',
                icon: '#i-compass',
                colorClass: 'c-monarch',
                bgClass: 'bg-monarch'
            },
            ev_india: {
                label: '印度',
                icon: '#i-compass',
                colorClass: 'c-resource',
                bgClass: 'bg-resource'
            },
            ev_africa: {
                label: '非洲',
                icon: '#i-compass',
                colorClass: 'c-army',
                bgClass: 'bg-army'
            },
            ev_eastasia: {
                label: '东亚',
                icon: '#i-star',
                colorClass: 'c-custom',
                bgClass: 'bg-custom'
            },
            ev_sea_oce: {
                label: '南洋',
                icon: '#i-ship',
                colorClass: 'c-navy',
                bgClass: 'bg-navy'
            },
            ev_americas: {
                label: '美洲',
                icon: '#i-star',
                colorClass: 'c-monarch',
                bgClass: 'bg-monarch'
            },
            ev_religion: {
                label: '宗教',
                icon: '#i-book',
                colorClass: 'c-religion',
                bgClass: 'bg-religion'
            },
            ev_colonial: {
                label: '殖民',
                icon: '#i-compass',
                colorClass: 'c-navy',
                bgClass: 'bg-navy'
            },
            ev_disaster: {
                label: '灾难',
                icon: '#i-flash',
                colorClass: 'c-neg',
                bgClass: 'bg-neg'
            },
            ev_buff: {
                label: '增益',
                icon: '#i-magic',
                colorClass: 'c-magic',
                bgClass: 'bg-magic'
            }
        },
        polarity: {
            pos: {
                label: '正面',
                icon: '#i-up',
                colorClass: 'c-pos',
                bgClass: 'bg-pos',
                codeClass: 'code-pos'
            },
            neg: {
                label: '负面',
                icon: '#i-down',
                colorClass: 'c-neg',
                bgClass: 'bg-neg',
                codeClass: 'code-neg'
            },
            neutral: {
                label: '指令',
                icon: '#i-term-box',
                colorClass: 'c-neutral',
                bgClass: 'bg-neutral',
                codeClass: 'code-neutral'
            }
        }
    };
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const PHOSPHOR_MAP = {
        '#i-search': 'ph-duotone ph-magnifying-glass',
        '#i-close': 'ph-duotone ph-x-circle',
        '#i-x': 'ph-duotone ph-x',
        '#i-menu': 'ph-duotone ph-list',
        '#i-kbd': 'ph-duotone ph-keyboard',
        '#i-compass': 'ph-duotone ph-compass',
        '#i-flash': 'ph-duotone ph-lightning',
        '#i-crown': 'ph-duotone ph-crown',
        '#i-sword': 'ph-duotone ph-sword',
        '#i-book': 'ph-duotone ph-book-open',
        '#i-focus': 'ph-duotone ph-crosshair',
        '#i-award': 'ph-duotone ph-medal',
        '#i-star': 'ph-fill ph-star',
        '#i-star-line': 'ph-duotone ph-star',
        '#i-copy': 'ph-duotone ph-copy',
        '#i-check': 'ph-duotone ph-check-circle',
        '#i-ship': 'ph-duotone ph-anchor',
        '#i-magic': 'ph-duotone ph-sparkle',
        '#i-coin': 'ph-duotone ph-coins',
        '#i-up': 'ph-duotone ph-arrow-circle-up',
        '#i-down': 'ph-duotone ph-arrow-circle-down',
        '#i-term-box': 'ph-duotone ph-terminal-window',
        '#i-term': 'ph-duotone ph-terminal',
        '#i-flag': 'ph-duotone ph-flag',
        '#i-play': 'ph-duotone ph-play',
        '#i-plus': 'ph-duotone ph-plus',
        '#i-history': 'ph-duotone ph-clock-counter-clockwise',
        '#i-trash': 'ph-duotone ph-trash',
        '#i-list': 'ph-duotone ph-list-bullets',
        '#i-link': 'ph-duotone ph-link',
        '#i-sidebar': 'ph-duotone ph-sidebar-simple',
        '#i-warn': 'ph-duotone ph-warning',
        '#i-castle': 'ph-duotone ph-castle-turret'
    };
    let useSvgIconFallback = false;

    function buildFallbackSvg(id, cls) {
        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('class', cls ? `ico ${cls}` : 'ico');
        svg.setAttribute('aria-hidden', 'true');
        const use = document.createElementNS(SVG_NS, 'use');
        use.setAttribute('href', id);
        svg.appendChild(use);
        return svg;
    }

    function createIcon(id, cls) {
        if (useSvgIconFallback) return buildFallbackSvg(id, cls);
        const i = document.createElement('i');
        const ph = PHOSPHOR_MAP[id] || 'ph-duotone ph-sparkle';
        i.className = `ico ${ph}${cls?' '+cls:''}`;
        i.dataset.ico = id;
        i.setAttribute('aria-hidden', 'true');
        return i;
    }

    function setIcon(node, id) {
        if (!node) return;
        if (node.tagName && node.tagName.toLowerCase() === 'svg') {
            const use = node.querySelector('use');
            if (use) use.setAttribute('href', id);
            return;
        }
        const ph = PHOSPHOR_MAP[id] || 'ph-duotone ph-sparkle';
        const extras = Array.from(node.classList).filter((c) => c !== 'ico' && c !== 'ph-duotone' && c !== 'ph-fill' && !c.startsWith('ph-'));
        node.className = `ico ${ph}${extras.length?' '+extras.join(' '):''}`;
        node.dataset.ico = id;
    }

    function checkPhosphorFontFallback() {
        function fallback() {
            if (useSvgIconFallback) return;
            useSvgIconFallback = true;
            document.querySelectorAll('i.ico[data-ico]').forEach(node => {
                const extras = [...node.classList].filter(c => c !== 'ico' && !c.startsWith('ph-')).join(' ');
                const svg = buildFallbackSvg(node.dataset.ico, extras);
                if (node.hasAttribute('style')) svg.setAttribute('style', node.getAttribute('style'));
                node.replaceWith(svg);
            });
        }
        async function verify() {
            if (!document.fonts) {
                fallback();
                return;
            }
            try {
                const faces = await Promise.all(['Phosphor-Duotone', 'Phosphor-Fill'].map(name => document.fonts.load('16px "' + name + '"')));
                if (faces.some(matches => !matches.length)) fallback();
            } catch (_) {
                fallback();
            }
        }
        if (document.readyState === 'complete') verify();
        else window.addEventListener('load', verify, {
            once: true
        });
    }
    const $ = (id) => document.getElementById(id);
    const on = (n, ev, fn) => n && n.addEventListener(ev, fn);
    const BOOL_PROPS = new Set(['disabled', 'checked', 'required', 'hidden', 'spellcheck']);

    function el(tag, props, ...kids) {
        const n = document.createElement(tag);
        if (props) {
            for (const [k, v] of Object.entries(props)) {
                if (v == null) continue;
                if (k === 'cls') n.className = v;
                else if (k === 'css') n.style.cssText = v;
                else if (k === 'data') Object.assign(n.dataset, v);
                else if (k === 'on') {
                    for (const [ev, fn] of Object.entries(v)) n.addEventListener(ev, fn);
                } else if (k.startsWith('aria-') || k === 'role') n.setAttribute(k, String(v));
                else if (BOOL_PROPS.has(k)) n[k] = Boolean(v);
                else if (v !== false) {
                    if (k in n) n[k] = v;
                    else n.setAttribute(k, String(v));
                }
            }
        }
        for (const c of kids.flat()) {
            if (c != null && c !== false) n.append(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
        }
        return n;
    }

    function sanitizeArg(raw) {
        if (typeof raw !== 'string' && typeof raw !== 'number') return '';
        return String(raw).replace(/[\u0000-\u001F\u007F]+/g, ' ').replace(/[\u200B\u202A-\u202E\u2066-\u2069\uFEFF]/g, '').replace(/\s+/g, ' ').trim();
    }

    function sanitizeTag(raw) {
        return sanitizeArg(raw).replace(/[^a-zA-Z0-9_]/g, '').toUpperCase().slice(0, 6);
    }

    function sanitizeProv(raw) {
        return sanitizeArg(raw).replace(/[^0-9]/g, '').slice(0, 6);
    }

    function isSubsequence(needle, haystack) {
        let i = 0;
        for (let j = 0; j < haystack.length && i < needle.length; j++) {
            if (haystack.charCodeAt(j) === needle.charCodeAt(i)) i++;
        }
        return i === needle.length;
    }
    const toastEl = $('toast');
    const unsavedKeys = new Set();
    let toastTimer = 0;
    let toastPaused = false;
    let toastDismissMs = 2300;
    toastEl.addEventListener('mouseenter', () => {
        if (toastEl.classList.contains('has-action')) {
            toastPaused = true;
            clearTimeout(toastTimer);
        }
    });
    toastEl.addEventListener('mouseleave', () => {
        if (toastPaused) {
            toastPaused = false;
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => toastEl.classList.remove('is-show', 'has-action'), 1800);
        }
    });

    function showToast(msg, isWarn = false, undoAction = null) {
        if (unsavedKeys.size) {
            isWarn = true;
            msg += '（部分更改仅本次有效，请检查本地存储）';
        }
        toastEl.replaceChildren(document.createTextNode(msg));
        toastEl.classList.toggle('is-warn', Boolean(isWarn));
        const hasUndo = typeof undoAction === 'function';
        toastEl.classList.toggle('has-action', hasUndo);
        if (hasUndo) {
            const undoBtn = document.createElement('button');
            undoBtn.type = 'button';
            undoBtn.className = 'toast-undo-btn';
            undoBtn.textContent = '撤销';
            undoBtn.addEventListener('click', () => {
                clearTimeout(toastTimer);
                toastPaused = false;
                toastEl.classList.remove('is-show', 'has-action');
                try {
                    undoAction();
                } catch (_) {}
            });
            toastEl.appendChild(undoBtn);
        }
        toastEl.classList.add('is-show');
        clearTimeout(toastTimer);
        toastPaused = false;
        toastDismissMs = hasUndo ? 5200 : 2300;
        toastTimer = setTimeout(() => toastEl.classList.remove('is-show', 'has-action'), toastDismissMs);
        if (typeof onPipToastHook === 'function') onPipToastHook(msg, Boolean(isWarn));
    }

    function pulseElement(node) {
        if (!node) return;
        node.classList.remove('is-pulse-pop');
        void node.offsetWidth;
        node.classList.add('is-pulse-pop');
    }

    function loadStorage(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw && raw.length <= MAX_IMPORT_BYTES ? JSON.parse(raw) : fallback;
        } catch (_) {
            return fallback;
        }
    }

    function saveStorage(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            unsavedKeys.delete(key);
            return true;
        } catch (_) {
            unsavedKeys.add(key);
            showToast('本地保存失败', true);
            return false;
        }
    }
    const isRecord = x => x !== null && typeof x === 'object' && !Array.isArray(x);
    const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
    const MAX_HISTORY = 25,
        MAX_CMD = 256,
        MAX_USAGE = 3000;
    const validKey = k => typeof k === 'string' && k.length > 0 && k.length <= 120 && k === sanitizeArg(k) && !['__proto__', 'prototype', 'constructor'].includes(k);
    const validCmd = (s, n = MAX_CMD) => typeof s === 'string' && s.length <= n && !!sanitizeArg(s) && !/[\u0000-\u0008\n-\u001f\u007f\u200b\u2028-\u202e\u2066-\u2069\ufeff]/.test(s);

    function need(ok) {
        if (!ok) throw new Error('backup');
    }

    function uniqueRows(list, normalize, limit, strict = false) {
        if (strict) need(Array.isArray(list) && list.length <= limit);
        if (!Array.isArray(list)) return [];
        const result = [],
            seen = new Set();
        for (const [i, raw] of list.slice(0, limit).entries()) {
            const row = normalize(raw, i);
            if (strict) {
                need(row && !seen.has(row.id));
                need(typeof raw.name === 'string' && (raw.id === undefined || raw.id === row.id));
                if (row.isCustomCombo) {
                    need(raw.steps.length === row.steps.length && raw.name.length <= 28);
                    need(raw.desc == null || (typeof raw.desc === 'string' && raw.desc.length <= 80));
                    need(raw.requireTag === undefined || typeof raw.requireTag === 'boolean');
                    for (const st of raw.steps) {
                        need(isRecord(st) && validCmd(st.cmd) && (st.note == null || (typeof st.note === 'string' && st.note.length <= 160)));
                        need(st.taggable === undefined || typeof st.taggable === 'boolean');
                    }
                } else {
                    need(validCmd(raw.cmd, 80) && raw.name.length <= 40 && typeof raw.effect === 'string' && raw.effect.length <= 100);
                    need(raw.type === undefined || VALID_TYPES.has(raw.type));
                    need(raw.inputType === undefined || VALID_INPUTS.has(raw.inputType));
                }
            }
            if (!row || seen.has(row.id)) continue;
            seen.add(row.id);
            result.push(row);
        }
        return result;
    }

    function safeUsage(raw, strict = false) {
        const result = Object.create(null);
        if (strict) need(isRecord(raw) && Object.keys(raw).length <= MAX_USAGE);
        if (!isRecord(raw)) return result;
        for (const key of Object.keys(raw).slice(0, MAX_USAGE)) {
            const v = raw[key];
            const valid = validKey(key) && isRecord(v) && Number.isSafeInteger(v.count) && v.count > 0 && (v.last == null || (Number.isFinite(v.last) && v.last >= 0));
            if (strict) need(valid);
            if (valid) result[key] = {
                count: Math.min(9999, v.count),
                last: Math.min(Date.now(), v.last || 0)
            };
        }
        return result;
    }

    function readPrefs(raw, rules, strict = false) {
        if (strict) need(isRecord(raw) && Object.keys(rules).some(k => own(raw, k)));
        const out = Object.create(null);
        for (const [k, [fallback, check]] of Object.entries(rules)) {
            const has = isRecord(raw) && own(raw, k);
            const ok = has && check(raw[k]);
            if (strict && has) need(ok);
            out[k] = ok ? raw[k] : fallback;
        }
        return out;
    }
    const within = (a, b, decimal = false) => x => (decimal ? Number.isFinite(x) : Number.isInteger(x)) && x >= a && x <= b;
    const choice = (...values) => x => values.includes(x);
    const bool = x => typeof x === 'boolean';
    const techValue = within(1, 32),
        countValue = within(0, 999),
        ability = within(-50, 200, true);
    const modeValue = choice('standard', 'budget', 'maxdps'),
        tableValue = choice('all32', 'key');

    function normalizeCustomItem(raw, fallbackIdx) {
        if (!isRecord(raw) || typeof raw.name !== 'string' || typeof raw.effect !== 'string' || !validCmd(raw.cmd, 80)) return null;
        const name = sanitizeArg(raw.name).slice(0, 40);
        const cmd = sanitizeArg(raw.cmd).slice(0, 80);
        const effect = sanitizeArg(raw.effect).slice(0, 100);
        if (!name || !cmd || !effect) return null;
        const rawId = typeof raw.id === 'string' && SAFE_CUSTOM_ID_RE.test(raw.id) ? raw.id : `custom_${Date.now()}_${fallbackIdx}`;
        return {
            id: rawId,
            name,
            cmd,
            effect,
            type: VALID_TYPES.has(raw.type) ? raw.type : 'breakthrough',
            subtype: 'custom',
            polarity: 'neutral',
            inputType: VALID_INPUTS.has(raw.inputType) ? raw.inputType : 'none',
            isCustom: true
        };
    }
    let activePipWin = null;
    let onPipSyncHook = null;
    let onPipToastHook = null;
    async function copyText(text) {
        let fw = window;
        try {
            if (activePipWin && !activePipWin.closed && activePipWin.document.hasFocus()) fw = activePipWin;
        } catch (_) {
            activePipWin = null;
        }
        if (fw.navigator && fw.navigator.clipboard && fw.isSecureContext) {
            try {
                await fw.navigator.clipboard.writeText(text);
                return;
            } catch (_) {}
        }
        const tryExec = (w) => {
            const d = w.document;
            const previous = d.activeElement;
            const ta = d.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.setAttribute('aria-hidden', 'true');
            ta.tabIndex = -1;
            ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;';
            d.body.appendChild(ta);
            try {
                ta.focus({
                    preventScroll: true
                });
                ta.select();
                ta.setSelectionRange(0, text.length);
                return d.execCommand('copy');
            } catch (_) {
                return false;
            } finally {
                ta.remove();
                previous?.focus?.({
                    preventScroll: true
                });
            }
        };
        if (tryExec(fw)) return;
        if (fw !== window && tryExec(window)) return;
        throw new Error('copy failed');
    }
    const rawFavs = loadStorage(STORAGE_KEYS.favs, []);
    let favSet = new Set(Array.isArray(rawFavs) ? rawFavs.slice(0, MAX_FAV_ITEMS).filter(validKey) : []);
    const rawHist = loadStorage(STORAGE_KEYS.history, []);

    function normalizeHistoryEntry(raw) {
        if (typeof raw === 'string') {
            if (!validCmd(raw)) return null;
            const cmd = sanitizeArg(raw);
            return cmd ? {
                cmd,
                note: ''
            } : null;
        }
        if (raw && typeof raw === 'object' && typeof raw.cmd === 'string') {
            if (!validCmd(raw.cmd)) return null;
            const cmd = sanitizeArg(raw.cmd);
            const note = sanitizeArg(raw.note || '').slice(0, 160);
            return cmd ? {
                cmd,
                note
            } : null;
        }
        return null;
    }
    let copyHistory = Array.isArray(rawHist) ? rawHist.slice(0, MAX_HISTORY).map(normalizeHistoryEntry).filter(Boolean) : [];
    const rawCustom = loadStorage(STORAGE_KEYS.custom, []);
    let customItems = uniqueRows(rawCustom, normalizeCustomItem, MAX_CUSTOM_ITEMS);
    const TAGGABLE_CMD_HEADS = new Set(['event', 'add_heir', 'die', 'kill_heir', 'cash', 'manpower', 'sailors', 'powerpoints', 'adm', 'dip', 'mil', 'stability', 'prestige', 'legitimacy', 'add_republican_tradition', 'horde_unity', 'devotion', 'corrupt', 'exhaust', 'inflation', 'imperial_authority', 'absolutism', 'reformprogress', 'army_professionalism', 'army_tradition', 'navy_tradition', 'innovativeness', 'splendor', 'army_drill', 'crownland', 'age_ruler', 'age_heir', 'leader', 'admiral', 'add_pi', 'add_pa', 'church_power', 'authority', 'ai', 'tag', 'integrate', 'vassalize', 'form_union', 'clearae', 'annex', 'create_march']);

    function inferStepTaggable(cmd) {
        const clean = sanitizeArg(cmd);
        if (!clean) return false;
        if (/\{TAG\}/i.test(clean)) return true;
        const tokens = clean.split(' '),
            head = tokens[0].toLowerCase();
        if (!TAGGABLE_CMD_HEADS.has(head)) return false;
        if (['event', 'testevent'].includes(head)) return tokens.length === 2 && BUILTIN_DATA.some(x => x.type === 'event' && x.inputType === 'optional_tag' && x.cmd.toLowerCase() === tokens[1].toLowerCase());
        if (['tag', 'integrate', 'vassalize', 'form_union', 'clearae', 'annex', 'create_march', 'die', 'kill_heir', 'ai'].includes(head)) return tokens.length === 1;
        if (head === 'leader' || head === 'admiral') return tokens.length === 5;
        return (tokens.length === 1 && head === 'add_heir') || (tokens.length === 2 && /^-?\d+(?:\.\d+)?$/.test(tokens[1]));
    }

    function normalizeCustomCombo(raw, fallbackIdx) {
        if (!raw || typeof raw !== 'object') return null;
        const name = sanitizeArg(raw.name).slice(0, 28);
        if (!name || !Array.isArray(raw.steps) || raw.steps.length > MAX_COMBO_STEPS) return null;
        const steps = [];
        for (let i = 0; i < raw.steps.length && steps.length < MAX_COMBO_STEPS; i++) {
            const st = raw.steps[i];
            if (!isRecord(st) || !validCmd(st.cmd)) return null;
            const cmd = sanitizeArg(st.cmd);
            const note = sanitizeArg(st.note || '').slice(0, 160);
            steps.push({
                cmd,
                note,
                taggable: st.taggable !== false && inferStepTaggable(cmd)
            });
        }
        if (!steps.length) return null;
        const rawId = typeof raw.id === 'string' && SAFE_COMBO_ID_RE.test(raw.id) ? raw.id : `combo_${Date.now()}_${fallbackIdx}`;
        return {
            id: rawId,
            name,
            desc: sanitizeArg(raw.desc || '').slice(0, 80),
            requireTag: raw.requireTag === true,
            steps,
            isCustomCombo: true
        };
    }
    const rawCombos = loadStorage(STORAGE_KEYS.combos, []);
    let customCombos = uniqueRows(rawCombos, normalizeCustomCombo, MAX_CUSTOM_COMBOS);
    let usageStats = safeUsage(loadStorage(STORAGE_KEYS.usage, null));
    let currentSortMode = loadStorage(STORAGE_KEYS.sortMode, 'default');
    if (!['default', 'smart', 'fav'].includes(currentSortMode)) currentSortMode = 'default';
    let globalTag = '';
    let globalProv = '';
    let globalLinkEnabled = true;
    let currentFilter = 'all';
    let currentSearch = '';
    let cards = [];
    const cardMap = new WeakMap();
    const btnTimers = new WeakMap();

    function getCardKey(trait) {
        return trait.isCustom ? trait.id : `${trait.type}:${trait.cmd}`;
    }
    const historyPanel = $('historyPanel'),
        historyList = $('historyList'),
        historyCount = $('historyCount');
    const historyFab = $('historyFab');
    const COUNTRY_TAG_MAP = Object.create(null);
    COUNTRY_TAGS.forEach((c) => {
        COUNTRY_TAG_MAP[c.tag.toUpperCase()] = c.cn;
    });
    const AGE_LABEL_MAP = {
        '0': '地理大发现时代',
        '1': '宗教改革时代',
        '2': '专制主义时代',
        '3': '革命时代'
    };
    const INSTITUTION_MAP = {
        feudalism: '封建制',
        renaissance: '文艺复兴',
        new_world_i: '殖民主义',
        printing_press: '印刷机',
        global_trade: '全球贸易',
        manufactories: '工厂制度',
        enlightenment: '启蒙运动',
        industrialization: '工业化'
    };
    const ESTATE_MAP = {
        estate_nobles: '贵族',
        estate_burghers: '市民',
        estate_church: '教士',
        estate_eunuchs: '宦官',
        estate_cossacks: '哥萨克',
        estate_dhimmi: '齐米',
        estate_nomadic_tribes: '游牧部落',
        estate_brahmins: '婆罗门',
        estate_jains: '耆那教',
        estate_maratha: '马拉塔',
        estate_rajput: '拉杰普特',
        estate_vaisyas: '吠舍',
        estate_janissaries: '耶尼切里',
        estate_qizilbash: '红头军',
        estate_ghulams: '古拉姆'
    };
    const COLONIAL_REGION_MAP = {
        colonial_eastern_america: '东美洲',
        colonial_mexico: '墨西哥',
        colonial_brazil: '巴西',
        colonial_peru: '秘鲁',
        colonial_the_carribean: '加勒比',
        colonial_canada: '加拿大',
        colonial_alaska: '阿拉斯加',
        colonial_australia: '澳大利亚',
        colonial_california: '加利福尼亚',
        colonial_colombia: '哥伦比亚',
        colonial_la_plata: '拉普拉塔',
        colonial_louisiana: '路易斯安那'
    };
    const CB_LABEL_MAP = {
        cb_conquest: '征服',
        cb_core: '收复核心',
        cb_vassalize_mission: '附庸',
        cb_restore_personal_union: '复辟联统',
        cb_imperial: '帝国主义',
        cb_crusade: '圣战',
        cb_take_mandate: '夺取天命',
        cb_spread_the_revolution: '传播革命',
        cb_trade_war_triggered: '贸易冲突',
        cb_humiliate_rotw: '羞辱宿敌'
    };
    const IDEA_GROUP_MAP = {
        administrative_ideas: '行政理念',
        diplomatic_ideas: '外交理念',
        quantity_ideas: '数量理念',
        quality_ideas: '质量理念',
        offensive_ideas: '进攻理念',
        defensive_ideas: '防御理念',
        religious_ideas: '宗教理念',
        humanist_ideas: '人文理念',
        economic_ideas: '经济理念',
        innovativeness_ideas: '创新理念',
        infrastructure_ideas: '基础设施理念',
        expansion_ideas: '扩张理念',
        exploration_ideas: '探索理念',
        trade_ideas: '贸易理念',
        influence_ideas: '影响理念',
        spy_ideas: '谍报理念',
        court_ideas: '宫廷理念',
        maritime_ideas: '海运理念',
        naval_ideas: '海军理念',
        aristocracy_ideas: '贵族理念',
        plutocracy_ideas: '财阀理念',
        mercenary_ideas: '雇佣兵理念',
        theocracy_gov_ideas: '神权理念',
        horde_gov_ideas: '游牧理念',
        indigenous_ideas: '土著理念'
    };
    const cmdIndex = {
        byFullCmd: new Map(),
        byBaseCmd: new Map(),
        byEventId: new Map(),
        byMonarchTrait: new Map(),
        byLeaderTrait: new Map(),
        byReligion: new Map()
    };

    function rebuildCommandIndex() {
        cmdIndex.byFullCmd.clear();
        cmdIndex.byBaseCmd.clear();
        cmdIndex.byEventId.clear();
        cmdIndex.byMonarchTrait.clear();
        cmdIndex.byLeaderTrait.clear();
        cmdIndex.byReligion.clear();
        const all = [...BUILTIN_DATA, ...customItems];
        all.forEach((entry) => {
            if (entry.isCustom) {
                cmdIndex.byFullCmd.set(entry.cmd.toLowerCase(), entry);
                return;
            }
            if (entry.type === 'event') {
                cmdIndex.byEventId.set(entry.cmd.toLowerCase(), entry);
                cmdIndex.byFullCmd.set(`event ${entry.cmd}`.toLowerCase(), entry);
            } else if (entry.type === 'monarch') {
                cmdIndex.byMonarchTrait.set(entry.cmd.toLowerCase(), entry);
                cmdIndex.byFullCmd.set(`add_trait ${entry.cmd}`.toLowerCase(), entry);
            } else if (entry.type === 'general') {
                cmdIndex.byLeaderTrait.set(entry.cmd.toLowerCase(), entry);
                cmdIndex.byFullCmd.set(`set_leader_trait ${entry.cmd}`.toLowerCase(), entry);
            } else if (entry.type === 'religion') {
                cmdIndex.byReligion.set(entry.cmd.toLowerCase(), entry);
                cmdIndex.byFullCmd.set(`change_religion ${entry.cmd}`.toLowerCase(), entry);
            } else {
                const lowerCmd = entry.cmd.toLowerCase();
                cmdIndex.byFullCmd.set(lowerCmd, entry);
                if (!cmdIndex.byBaseCmd.has(lowerCmd)) cmdIndex.byBaseCmd.set(lowerCmd, entry);
            }
        });
    }

    function compactNote(text, maxLen = 58) {
        const clean = sanitizeArg(text);
        if (clean.length <= maxLen) return clean;
        const stripped = clean.replace(/\s*[（(][^()（）]{14,}[)）]/g, '').trim();
        const chosen = stripped && stripped.length >= 6 ? stripped : clean;
        return chosen.length <= maxLen ? chosen : chosen.slice(0, maxLen - 1) + '…';
    }

    function shortEffect(effect) {
        const clean = sanitizeArg(effect || '');
        const noLongParen = clean.replace(/\s*\([^)]{12,}\)/g, '').trim();
        const base = noLongParen || clean;
        return base.length <= 36 ? base : base.slice(0, 35) + '…';
    }

    function describeDynamicTag(upper) {
        if (/^C\d{2}$/.test(upper)) return `殖民领 (${upper})`;
        if (/^D\d{2}$/.test(upper)) return `自定义国 (${upper})`;
        if (/^K\d{2}$/.test(upper) || upper === 'K100') return `仆从国 (${upper})`;
        if (/^E\d{2}$/.test(upper)) return `阶层分离国 (${upper})`;
        if (/^T\d{2}$/.test(upper)) return `贸易联盟市 (${upper})`;
        return '';
    }

    function formatTargetLabel(raw, isProv = false) {
        const t = sanitizeArg(raw);
        if (!t) return '';
        if (/^\d+$/.test(t)) return PROV_NAME_MAP[t] ? `${PROV_NAME_MAP[t]} (${t})` : `省份 ${t}`;
        const upper = t.toUpperCase();
        if (!isProv && COUNTRY_TAG_MAP[upper]) return `${COUNTRY_TAG_MAP[upper]} (${upper})`;
        if (!isProv) {
            const dyn = describeDynamicTag(upper);
            if (dyn) return dyn;
        }
        return isProv ? `省份 ${t}` : upper;
    }

    function formatItemNote(item, argVal = '') {
        const name = item.name;
        const rawArg = sanitizeArg(argVal);
        const isCustom = Boolean(item.isCustom);
        const type = item.category || item.type;
        const rawEffect = item.effect || (cmdIndex.byFullCmd.get((item.baseCommand || item.cmd || '').toLowerCase()) || {}).effect || '';
        if (isCustom) {
            return compactNote(rawArg ? `${name} · 参数 ${rawArg}` : `${name} · ${shortEffect(rawEffect)}`);
        }
        if (type === 'monarch') {
            const role = rawArg === 'heir' ? '继承人 heir' : (rawArg === 'consort' ? '配偶 consort' : (rawArg ? rawArg : '当前君主'));
            return compactNote(`${name}（${role}）· ${shortEffect(rawEffect)}`);
        }
        if (type === 'general') {
            return compactNote(`将领 · ${name} · ${shortEffect(rawEffect)}`);
        }
        if (type === 'religion') {
            return compactNote(rawArg ? `转教：${name} · ${formatTargetLabel(rawArg)}` : `转教：${name}（本国国教）`);
        }
        if (type === 'event') {
            const isProvEv = item.inputType === 'optional_prov';
            return compactNote(rawArg ? `${name} · ${formatTargetLabel(rawArg,isProvEv)}` : `${name} · ${shortEffect(rawEffect)}`);
        }
        const base = (item.baseCommand || item.cmd || '').toLowerCase();
        const parts = rawArg ? rawArg.split(' ').filter(Boolean) : [];
        if (!rawArg) return compactNote(`${name} · ${shortEffect(rawEffect)}`);
        if (base === 'manpower' && /^-?\d+(\.\d+)?$/.test(rawArg)) {
            const k = Number(rawArg);
            const sign = k >= 0 ? '+' : '-';
            const abs = Math.abs(k);
            const label = abs >= 10 ? `${+(abs/10).toFixed(1)} 万` : `${Math.round(abs*1000)}`;
            return compactNote(`${name} · ${sign}${label}人力`);
        }
        if (base === 'age' && AGE_LABEL_MAP[rawArg]) {
            return compactNote(`${name} · ${AGE_LABEL_MAP[rawArg]} (${rawArg})`);
        }
        if (base === 'corrupt' && rawArg === '0') {
            return compactNote(`${name} · 腐败清零`);
        }
        if (base === 'combat_dice') {
            return compactNote(rawArg === '-1' ? `${name} · 恢复随机骰子` : `${name} · 全图固定为 ${rawArg} 点`);
        }
        if (base === 'center_of_trade' && parts.length >= 2) {
            const act = parts[0] === '0' ? '移除贸易中心' : `设为 ${parts[0]} 级`;
            return compactNote(`${name} · ${formatTargetLabel(parts[1],true)} ${act}`);
        }
        if (['add_prosperity', 'add_devastation', 'add_local_autonomy', 'add_baseunrest'].includes(base) && parts.length >= 2) {
            return compactNote(`${name} · ${formatTargetLabel(parts[0],true)} (${parts[1]})`);
        }
        if (base === 'embrace' && parts.length >= 1) {
            const inst = parts[1] ? (INSTITUTION_MAP[parts[1].toLowerCase()] || parts[1]) : '全部思潮';
            return compactNote(`${name} · ${formatTargetLabel(parts[0],true)} · ${inst}`);
        }
        if (base === 'colonize' && COLONIAL_REGION_MAP[rawArg.toLowerCase()]) {
            return compactNote(`殖民大区 · ${COLONIAL_REGION_MAP[rawArg.toLowerCase()]}`);
        }
        if (base === 'add_cb' && parts.length >= 2) {
            const cb = CB_LABEL_MAP[parts[0].toLowerCase()] || parts[0];
            const actor = parts[2] ? ` (由 ${formatTargetLabel(parts[2])})` : '';
            return compactNote(`宣战理由：${cb} → ${formatTargetLabel(parts[1])}${actor}`);
        }
        if (base === 'add_opinion' && parts.length >= 1) {
            const tgt = parts[1] ? ` → ${formatTargetLabel(parts[1])}` : '';
            return compactNote(`${name} · ${formatTargetLabel(parts[0])}${tgt}`);
        }
        if (base === 'add_loyalty' && parts.length >= 2) {
            const est = ESTATE_MAP[parts[0].toLowerCase()] || parts[0];
            const numStr = /^\d+(\.\d+)?$/.test(parts[1]) ? `+${parts[1]}` : parts[1];
            return compactNote(`${name} · ${est} (${numStr})`);
        }
        if (base === 'add_idea_group' && parts.length >= 1) {
            const ideaName = IDEA_GROUP_MAP[parts[0].toLowerCase()] || parts[0];
            const tgt = parts[1] ? ` · ${formatTargetLabel(parts[1])}` : '';
            return compactNote(`${name} · ${ideaName}${tgt}`);
        }
        if (base === 'add_liberty_desire' && parts.length >= 1) {
            const tgt = parts[1] ? ` · ${formatTargetLabel(parts[1])}` : '（本国）';
            return compactNote(`${name} · ${parts[0]}${tgt}`);
        }
        if (item.inputType === 'tag' || item.inputType === 'optional_tag') {
            return compactNote(`${name} · ${formatTargetLabel(rawArg)}`);
        }
        if (item.inputType === 'province' || item.inputType === 'optional_prov') {
            return compactNote(`${name} · ${formatTargetLabel(rawArg,true)}`);
        }
        if (item.inputType === 'leader_pips' && parts.length >= 4) {
            const tgt = parts[4] ? ` · ${formatTargetLabel(parts[4])}` : '';
            return compactNote(`${name} · ${parts[0]}/${parts[1]}/${parts[2]}/${parts[3]}${tgt}`);
        }
        return compactNote(`${name} · ${rawArg}`);
    }

    function resolveCommandNote(rawCmd) {
        const clean = sanitizeArg(rawCmd);
        if (!clean) return '控制台指令';
        const tokens = clean.split(' ');
        const head = tokens[0].toLowerCase();
        let matchedCustom = null;
        for (let i = 0; i < customItems.length; i++) {
            const c = customItems[i];
            const lc = c.cmd.toLowerCase();
            if (clean.toLowerCase() === lc || clean.toLowerCase().startsWith(`${lc} `)) {
                if (!matchedCustom || c.cmd.length > matchedCustom.cmd.length) matchedCustom = c;
            }
        }
        if (matchedCustom) {
            const rest = clean.slice(matchedCustom.cmd.length).trim();
            return formatItemNote(matchedCustom, rest);
        }
        if ((head === 'event' || head === 'testevent') && tokens[1]) {
            const evEntry = cmdIndex.byEventId.get(tokens[1].toLowerCase());
            const modePrefix = head === 'testevent' ? '条件测试：' : '';
            const target = tokens[2] || '';
            if (evEntry) {
                const isProvEv = evEntry.inputType === 'optional_prov';
                const body = target ? `${evEntry.name} · ${formatTargetLabel(target,isProvEv)}` : `${evEntry.name} · ${shortEffect(evEntry.effect)}`;
                return compactNote(`${modePrefix}${body}`);
            }
            const fallback = target ? `${modePrefix}事件 ${tokens[1]} · ${formatTargetLabel(target)}` : `${modePrefix}事件 ${tokens[1]}（未收录/Mod事件）`;
            return compactNote(fallback);
        }
        if (head === 'add_trait' && tokens[1]) {
            const trait = cmdIndex.byMonarchTrait.get(tokens[1].toLowerCase());
            if (trait) return formatItemNote(trait, tokens.slice(2).join(' '));
            const role = tokens[2] === 'heir' ? '继承人 heir' : (tokens[2] === 'consort' ? '配偶 consort' : '当前君主');
            return compactNote(`添加君主特质：${tokens[1]}（${role}）`);
        }
        if (head === 'set_leader_trait' && tokens[1]) {
            const trait = cmdIndex.byLeaderTrait.get(tokens[1].toLowerCase());
            if (trait) return formatItemNote(trait, '');
            return compactNote(`设置将领特质：${tokens[1]}`);
        }
        if (head === 'change_religion' && tokens[1]) {
            if (tokens.length === 2) {
                const rel = cmdIndex.byReligion.get(tokens[1].toLowerCase());
                return rel ? formatItemNote(rel, '') : compactNote(`变更国教：${tokens[1]}`);
            }
            const rel = cmdIndex.byReligion.get(tokens[2].toLowerCase());
            return rel ? formatItemNote(rel, tokens[1]) : compactNote(`转教：${tokens[2]} · ${formatTargetLabel(tokens[1])}`);
        }
        const exact = cmdIndex.byFullCmd.get(clean.toLowerCase());
        if (exact) return formatItemNote(exact, '');
        const base = cmdIndex.byBaseCmd.get(head);
        if (base) return formatItemNote(base, tokens.slice(1).join(' '));
        return '自定义/未收录指令';
    }

    function hydrateHistoryNotes() {
        let changed = false;
        copyHistory = copyHistory.map((entry) => {
            if (entry.note && entry.note !== '自定义/未收录指令') return entry;
            const resolved = resolveCommandNote(entry.cmd);
            if (resolved && resolved !== entry.note) {
                changed = true;
                return {
                    cmd: entry.cmd,
                    note: resolved
                };
            }
            return entry;
        });
        if (changed) saveStorage(STORAGE_KEYS.history, copyHistory);
    }
    let historyFilterQuery = '';

    function renderHistory() {
        historyCount.textContent = `(${copyHistory.length})`;
        if (copyHistory.length === 0) {
            historyList.replaceChildren(el('p', {
                css: 'margin:0.4rem 0;font-size:12.5px;color:var(--text-muted);text-align:center;'
            }, '暂无复制记录'));
            if (typeof onPipSyncHook === 'function') onPipSyncHook();
            return;
        }
        const q = historyFilterQuery.trim().toLowerCase();
        const list = q ? copyHistory.filter((entry) => {
            const noteText = entry.note || resolveCommandNote(entry.cmd);
            return entry.cmd.toLowerCase().includes(q) || noteText.toLowerCase().includes(q);
        }) : copyHistory;
        if (list.length === 0) {
            historyList.replaceChildren(el('p', {
                css: 'margin:0.4rem 0;font-size:12px;color:var(--text-muted);text-align:center;'
            }, '未找到匹配的历史记录'));
            return;
        }
        const frag = document.createDocumentFragment();
        list.forEach((entry) => {
            const noteText = entry.note || resolveCommandNote(entry.cmd);
            frag.appendChild(el('div', {
                cls: 'history-item',
                title: `${entry.cmd}\n# ${noteText}`
            }, el('div', {
                cls: 'history-meta'
            }, el('code', {
                cls: 'history-cmd'
            }, entry.cmd), el('div', {
                cls: 'history-note'
            }, el('span', {
                cls: 'history-comment-mark',
                'aria-hidden': 'true'
            }, '#'), el('span', null, buildRichEffectFrag(noteText, null)))), el('div', {
                cls: 'history-actions'
            }, el('button', {
                type: 'button',
                cls: 'mini-q-btn',
                title: '加入底部临时待执行队列',
                'aria-label': `将 ${entry.cmd} 加入临时队列`,
                data: {
                    queueCmd: entry.cmd,
                    queueName: entry.cmd,
                    queueNote: noteText
                }
            }, '+'), el('button', {
                type: 'button',
                cls: 'event-copy-btn',
                title: '仅复制纯指令（不含注释）',
                'aria-label': `复制 ${entry.cmd}（${noteText}）`,
                data: {
                    copy: entry.cmd,
                    note: noteText
                }
            }, createIcon('#i-copy')))));
        });
        historyList.replaceChildren(frag);
        if (typeof onPipSyncHook === 'function') onPipSyncHook();
    }
    let onHistoryPushHook = null;

    function pushHistory(cmd, explicitNote = '', opts = {}) {
        const clean = sanitizeArg(cmd);
        if (!validCmd(clean)) return;
        const prev = copyHistory.find((x) => x.cmd === clean);
        const prevNote = (prev && prev.note && prev.note !== '自定义/未收录指令') ? prev.note : '';
        const resolvedNote = sanitizeArg(explicitNote || prevNote || resolveCommandNote(clean)).slice(0, 160);
        copyHistory = [{
            cmd: clean,
            note: resolvedNote
        }, ...copyHistory.filter((x) => x.cmd !== clean)].slice(0, MAX_HISTORY);
        saveStorage(STORAGE_KEYS.history, copyHistory);
        renderHistory();
        pulseElement($('historyFab'));
        if (typeof onHistoryPushHook === 'function') {
            onHistoryPushHook(clean, opts || {});
        }
    }
    async function handleCopyButton(text, btn, explicitNote = '', opts = {}) {
        if (!btn) {
            try {
                await copyText(text);
                pushHistory(text, explicitNote, opts);
                showToast(`已复制：${text}`);
                if (navigator.vibrate) navigator.vibrate(30);
            } catch (_) {
                showToast('剪贴板受限，请手动选中代码复制', true);
            }
            return;
        }
        const svg = btn.querySelector('.ico');
        const textSpan = btn.querySelector('.btn-text');
        if (textSpan && !btn.dataset.origLabel) {
            btn.dataset.origLabel = textSpan.textContent || '复制代码';
        }
        if (btnTimers.has(btn)) clearTimeout(btnTimers.get(btn));
        try {
            await copyText(text);
            pushHistory(text, explicitNote, opts);
            btn.classList.remove('is-error');
            btn.classList.add('is-copied');
            setIcon(svg, '#i-check');
            if (textSpan) textSpan.textContent = '已复制';
            if (navigator.vibrate) navigator.vibrate(30);
        } catch (_) {
            btn.classList.remove('is-copied');
            btn.classList.add('is-error');
            if (textSpan) textSpan.textContent = '复制失败';
            showToast('剪贴板受限，请手动选中代码复制', true);
        }
        const t = setTimeout(() => {
            btn.classList.remove('is-copied', 'is-error');
            setIcon(svg, '#i-copy');
            if (textSpan) textSpan.textContent = btn.dataset.origLabel || '复制代码';
            btnTimers.delete(btn);
        }, 1400);
        btnTimers.set(btn, t);
    }
    const PROVINCE_EVENT_IDS = new Set(["1023","2036","2060","2061","2062","2063","2064","2065","2066","2067","3071","3072","3073","3074","3075","3076","3077","3079","3098","4900","4901","5001","5002","5003","5004","5057","5062","5073","5087","6016","6032","6033","6163","6164","6165","6166","6167","6168","6169","6170","6171","6172","6173","6174","6175","6176","6178","6179","6183","6185","6186","6188","6189","6190","6331","746","757","758","8000","8001","8002","8003","9006","9008","9014","9471","9481","949","950","960","aow_events.1","aow_events.11","aow_events.13","aow_events.14","aow_events.16","aow_events.17","aow_events.18","aow_events.24","aow_events.25","aow_events.27","aow_events.28","aow_events.29","aow_events.30","aow_events.44","aow_events.45","aow_events.46","aow_events.47","aow_events.52","army_professionalism_events.14","army_professionalism_events.15","army_professionalism_events.18","army_professionalism_events.2","army_professionalism_events.3","brahmins_estate_events.1","buddhism_events.10","buddhism_events.11","buddhism_events.12","buddhism_events.13","buddhism_events.16","buddhism_events.2","buddhism_events.22","buddhism_events.24","buddhism_events.25","buddhism_events.26","buddhism_events.3","buddhism_events.30","buddhism_events.8","burghers_estate_events.16","canal_events.1","canal_events.10","canal_events.11","canal_events.12","canal_events.13","canal_events.2","canal_events.20","canal_events.21","canal_events.22","canal_events.23","canal_events.24","canal_events.3","canal_events.4","canal_events.5","canal_events.6","canal_events.7","canal_events.8","canal_events.9","center_of_revolution.1000","center_of_revolution.1001","church_estate_events.11","civil_war.4","colonial.1","colonial.10","colonial.11","colonial.12","colonial.13","colonial.14","colonial.15","colonial.16","colonial.17","colonial.18","colonial.19","colonial.2","colonial.20","colonial.3","colonial.4","colonial.5","colonial.8","colonial.9","colonial_nation.191","conquest_of_paradise.300","conquest_of_paradise.301","conquest_of_paradise.303","conquest_of_paradise.304","conquest_of_paradise.305","conquest_of_paradise.306","conquest_of_paradise.307","conquest_of_paradise.310","conquest_of_paradise.311","conquest_of_paradise.312","conquest_of_paradise.319","conquest_of_paradise.321","conquest_of_paradise.322","conquest_of_paradise.323","coptic_flavor.100","cossack_estate_events.15","devotion_events.105","devotion_events.17","devotion_events.20","devotion_events.206","dhimmi_estate_events.9","dodo.1","dutch_republic.26","dutch_republic.28","dutch_republic.29","dutch_republic.30","elective_monarchy.13","exploration_events.1","exploration_events.10","exploration_events.11","exploration_events.12","exploration_events.13","exploration_events.14","exploration_events.15","exploration_events.2","exploration_events.3","exploration_events.4","exploration_events.5","exploration_events.6","exploration_events.7","exploration_events.8","exploration_events.9","fetishist_flavor.150","fetishist_flavor.151","fetishist_flavor.153","fetishist_flavor.170","fetishist_flavor.171","fetishist_flavor.172","fetishist_flavor.418","fetishist_flavor.419","fetishist_flavor.452","fetishist_flavor.456","fetishist_flavor.457","fetishist_flavor.458","fetishist_flavor.460","fetishist_flavor.461","flavor_arm.3","flavor_boh.13","flavor_eth.23","flavor_eth.9","flavor_ful.1","flavor_gbr.200","flavor_jap.35","flavor_jap.60","flavor_jap.61","flavor_kon.103","flavor_mal.2","flavor_nub.1","flavor_sax.3","flavor_sul.1","flavor_ter.1","flavor_tre.2","flavor_tur.207","french_wars_of_religion.13","french_wars_of_religion.6","french_wars_of_religion.7","french_wars_of_religion.8","french_wars_of_religion.9","harem_events.19","harem_events.22","harem_events.24","institution_events.26","institution_events.60","institution_events.73","inti_events.10","inti_events.13","inti_events.18","inti_events.19","inti_events.7","jains_estate_events.1","japan.1","jewish_flavor.6","marathas_estate_events.1","mee_byzantine_events.23","mee_byzantine_events.7","muslim_dlc.25","native_americans.1","native_americans.12","native_americans.17","native_americans.18","native_americans.19","native_americans.2","native_americans.23","native_americans.3","native_americans.4","new_flavour_mlo.15","nobles_estate_events.12","papacy_events.7","parlaments.1","parlaments.10","parlaments.11","parlaments.12","parlaments.13","parlaments.14","parlaments.15","parlaments.16","parlaments.17","parlaments.18","parlaments.19","parlaments.2","parlaments.25","parlaments.26","parlaments.27","parlaments.28","parlaments.29","parlaments.3","parlaments.30","parlaments.4","parlaments.5","parlaments.6","parlaments.7","parlaments.8","parlaments.9","parlaments.99","passive_effects_events.13","passive_effects_events.9","privateers.1","propagate_religion_events.11","protestantism_events.10","protestantism_events.30","protestantism_events.34","protestantism_events.35","protestantism_events.36","protestantism_events.37","protestantism_events.40","protestantism_events.7","rajputs_estate_events.1","random_event.21","random_event.22","random_event.23","random_event.24","reformed_events.1","reformed_events.2","reformed_events.4","reformed_events.7","religious_events.1","religious_events.10","religious_events.11","religious_events.12","religious_events.13","religious_events.14","religious_events.2","religious_events.3","religious_events.4","religious_events.5","religious_events.6","religious_events.7","religious_events.8","religious_events.9","republic_factions.1","republic_factions.21","republic_factions.3","republic_factions.4","republic_factions.8","republican_dictatorship.10","republican_dictatorship.9","seven_cities_events.1","seven_cities_events.100","seven_cities_events.101","seven_cities_events.102","seven_cities_events.103","seven_cities_events.104","seven_cities_events.105","seven_cities_events.2","seven_cities_events.200","seven_cities_events.201","seven_cities_events.202","seven_cities_events.203","seven_cities_events.204","seven_cities_events.205","seven_cities_events.206","seven_cities_events.207","seven_cities_events.208","seven_cities_events.209","seven_cities_events.210","seven_cities_events.211","seven_cities_events.212","seven_cities_events.213","seven_cities_events.214","seven_cities_events.215","seven_cities_events.216","seven_cities_events.217","seven_cities_events.218","seven_cities_events.219","seven_cities_events.220","seven_cities_events.221","seven_cities_events.222","seven_cities_events.223","seven_cities_events.3","seven_cities_events.300","seven_cities_events.301","seven_cities_events.302","seven_cities_events.303","seven_cities_events.304","seven_cities_events.305","seven_cities_events.306","seven_cities_events.307","seven_cities_events.308","seven_cities_events.309","seven_cities_events.310","seven_cities_events.4","seven_cities_events.400","seven_cities_events.401","seven_cities_events.402","seven_cities_events.405","seven_cities_events.406","seven_cities_events.407","seven_cities_events.408","seven_cities_events.409","seven_cities_events.410","seven_cities_events.413","seven_cities_events.414","seven_cities_events.5","seven_cities_events.6","seven_cities_events.7","seven_cities_events.8","sikhism_flavor.1","sikhism_flavor.13","synthetic_dawn.4","tengri_events.22","tengri_events.23","tengri_events.41","tengri_events.42","tengri_events.48","tengri_events.55","tengri_events.59","tengri_events.7","trade_company_events.1","trade_company_events.10","trade_company_events.11","trade_company_events.2","trade_company_events.3","trade_company_events.5","trade_company_events.6","trade_company_events.7","trade_company_events.8","trade_company_events.9","tribal_estate_events.10","tribal_federation_events.11","tyw_events.10","tyw_events.22","tyw_events.25","tyw_events.5","vaisyas_estate_events.1","volcano_events.1","war_of_the_roses.10","war_of_the_roses.11","war_of_the_roses.6","west_african.11","west_african.18","west_african.22","west_african.5","west_african.7","west_african.9"]);
    let globalLinkVersion = 0;

    function getEffectiveArg(item) {
        const rawInputVal = item.input ? item.input.value : (item.localInputValue || '');
        const localVal = sanitizeArg(rawInputVal);
        if (localVal) return {
            val: localVal,
            isGlobal: false
        };
        if (!globalLinkEnabled || item.localOnly) return {
            val: '',
            isGlobal: false
        };
        if ((item.inputType === 'tag' || item.inputType === 'optional_tag') && globalTag) {
            return {
                val: globalTag,
                isGlobal: true
            };
        }
        if ((item.inputType === 'province' || item.inputType === 'optional_prov' || item.inputType === 'colonize_target' || item.inputType === 'embrace_pair') && globalProv) {
            return {
                val: globalProv,
                isGlobal: true
            };
        }
        if (item.inputType === 'prov_pair' && globalProv && item.pairDefault) {
            return {
                val: `${globalProv} ${item.pairDefault}`,
                isGlobal: true
            };
        }
        if (item.inputType === 'cot_pair' && globalProv && item.pairDefault) {
            return {
                val: `${item.pairDefault} ${globalProv}`,
                isGlobal: true
            };
        }
        if (item.isReligion) {
            if (globalProv) return {
                val: globalProv,
                isGlobal: true
            };
            if (globalTag) return {
                val: globalTag,
                isGlobal: true
            };
        }
        return {
            val: '',
            isGlobal: false
        };
    }

    function getCommandText(item) {
        const {
            val
        } = getEffectiveArg(item);
        if (!val) return item.baseCommand;
        if (item.isReligion) return `${item.religionParts[0]} ${val} ${item.religionParts[1]}`;
        return `${item.baseCommand} ${val}`;
    }

    function updatePreview(item) {
        item.syncedGlobalVer = globalLinkVersion;
        if (!item.el || !item.input) return;
        item.localInputValue = item.input.value;
        if (item.clearBtn) {
            item.clearBtn.classList.toggle('is-show', item.input.value.trim().length > 0);
        }
        const {
            val,
            isGlobal
        } = getEffectiveArg(item);
        const parts = item.previewNodes;
        if (!val) {
            parts.before.nodeValue = item.baseCommand;
            parts.arg.textContent = '';
            parts.arg.hidden = true;
            parts.after.nodeValue = '';
            item.linkBadge.classList.remove('is-show', 'is-prov');
            return;
        }
        item.input.classList.remove('is-invalid');
        parts.arg.hidden = false;
        parts.arg.className = isGlobal ? 'cmd-arg-global' : 'cmd-arg-hl';
        parts.arg.textContent = val;
        if (item.isReligion) {
            parts.before.nodeValue = `${item.religionParts[0]} `;
            parts.after.nodeValue = ` ${item.religionParts[1]}`;
        } else {
            parts.before.nodeValue = `${item.baseCommand} `;
            parts.after.nodeValue = '';
        }
        if (isGlobal) {
            if (item.isReligion) {
                const isProvVal = /^\d+$/.test(val);
                item.linkBadge.textContent = isProvVal ? `联动省: ${val}` : `联动国: ${val}`;
                item.linkBadge.classList.toggle('is-prov', isProvVal);
            } else {
                const isProvType = ['province', 'optional_prov', 'colonize_target', 'prov_pair', 'embrace_pair', 'cot_pair'].includes(item.inputType);
                item.linkBadge.textContent = isProvType ? `联动省: ${val}` : `联动: ${val}`;
                item.linkBadge.classList.toggle('is-prov', isProvType);
            }
            item.linkBadge.classList.add('is-show');
        } else {
            item.linkBadge.classList.remove('is-show', 'is-prov');
        }
    }

    function syncPresetChips(item) {
        if (!item.el || !item.input || !item.presetChips.length) return;
        const cur = sanitizeArg(item.input.value);
        const parts = cur.split(' ').filter(Boolean);
        item.presetChips.forEach((c) => {
            const v = c.dataset.val || '';
            let active = v === cur && (v !== '' || !getEffectiveArg(item).val);
            if (!active && (item.inputType === 'estate_pair' || item.inputType === 'cb_pair') && parts[0]) {
                active = parts[0].toLowerCase() === v.toLowerCase();
            } else if (!active && item.inputType === 'embrace_pair' && parts[0]) {
                active = v === '' ? parts.length === 1 : (parts[1] || '').toLowerCase() === v.toLowerCase();
            }
            c.classList.toggle('is-active', active);
            c.setAttribute('aria-pressed', String(active));
        });
    }

    function validateCardArg(item, val) {
        if (val && !item.isCustom) {
            const args = val.split(/\s+/);
            const validCountry = z => /^(?:[a-z][a-z0-9]{2}|K100)$/i.test(z);
            const validProvince = z => /^\d+$/.test(z) && Number(z)>0;
            const inputKind=item.inputType;
            if(inputKind==='filename' && !/^[^\s\\/:*?"<>|]+\.txt$/i.test(val)) return '请填写不含空格和路径的 .txt 文件名';
            if (['age','age_heir','age_ruler','combat_dice','tech'].includes(item.cmdHead) && !/^-?\d+$/.test(args[0])) return '此处需要整数';
            if ((inputKind==='cb_pair' && args[2] && !validCountry(args[2])) || (inputKind==='leader_pips' && args[4] && !validCountry(args[4]))) return '可选国家代码格式不正确';
            if ((inputKind==='tag' || inputKind==='optional_tag') && !args.every(validCountry)) return '国家代码需为 3 位，例如 FRA 或 D00';
            if (['province','optional_prov','prov_pair','embrace_pair'].includes(inputKind) && !validProvince(args[0])) return '请选择有效的正整数省份 ID';
            if (inputKind==='cot_pair' && !validProvince(args[1])) return '请输入等级和有效的省份 ID';
            if (['province','number','idea_pair','cb_pair'].includes(inputKind) && args[1] && !validCountry(args[1])) return '目标国家代码需为 3 位，例如 FRA';
            if (inputKind==='colonize_target' && !validProvince(val) && !/^colonial_[a-z_]+$/i.test(val)) return '请填写省份 ID 或殖民区域代码';
            if (item.isReligion && !validProvince(val) && !validCountry(val)) return '转教目标需为省份 ID 或三位国家代码';
        }
        if (val.length > 160 || getCommandText(item).length > MAX_CMD) return '参数过长，请精简指令后重试';
        if (val && item.category === 'event' && !item.isCustom && item.inputType !== 'optional_prov' && /^\d+$/.test(val)) return '国家事件的目标应为国家代码';
        if (item.inputType === 'date_str' && /^\d{4}\.\d{1,2}\.\d{1,2}$/.test(val)) {
            const [y, m, d] = val.split('.').map(Number);
            if (!y || d > new Date(Date.UTC(y, m, 0)).getUTCDate()) return '日期不存在，请检查年月日';
        }
        if (item.required && !val) {
            return `「${item.name}」需要填写必填参数 (或在顶部开启全局联动)`;
        }
        if (item.isReligion && val && !/^(\d+|[a-zA-Z0-9_]{2,6})$/.test(val)) {
            return `「${item.name}」参数应为省份 ID 或国家代码 (如 151 或 TUR)`;
        }
        if (!val) return '';
        if (item.inputType === 'number') {
            const numRe = item.allowOptTag ? /^(-?\d+(?:\.\d+)?)(?:\s+([a-zA-Z0-9_]{2,6}))?$/ : /^(-?\d+(?:\.\d+)?)$/;
            const m = val.match(numRe);
            if (!m) {
                return item.allowOptTag ? `「${item.name}」格式应为“数值”或“数值 国家Tag” (如 100 或 100 TUR)` : `「${item.name}」的参数应为数字 (如 100 或 -10)`;
            }
            const num = Number(m[1]);
            if (!Number.isFinite(num) || Math.abs(num) > Number.MAX_SAFE_INTEGER) return '数值超出有效范围';
            if (item.minVal !== null && num < item.minVal) {
                return `「${item.name}」的参数不能小于 ${item.minVal}`;
            }
            if (item.maxVal !== null && num > item.maxVal) {
                return `「${item.name}」的参数不能大于 ${item.maxVal}`;
            }
        }
        if (item.inputType === 'tag' || item.inputType === 'optional_tag') {
            const allowTwo = item.allowExtraArgs || item.allowOptTag;
            const re = allowTwo ? /^[a-zA-Z0-9_]{2,6}(\s+[a-zA-Z0-9_]{2,6})?$/ : /^[a-zA-Z0-9_]{2,6}$/;
            if (!re.test(val)) {
                return allowTwo ? `「${item.name}」格式应为“国家Tag”或“目标Tag [可选国家Tag]”` : `「${item.name}」的国家代码格式无效 (应为 3 位字母/数字，如 FRA)`;
            }
        }
        if (item.inputType === 'optional_prov' && !/^\d+$/.test(val)) {
            return `「${item.name}」需要填写纯数字省份 ID (如 151)`;
        }
        if (item.inputType === 'colonize_target') {
            if (!/^(\d+|colonial_[a-z_]+)$/i.test(val)) {
                return `「${item.name}」仅支持数字省份 ID (如 852) 或殖民大区代码 (如 colonial_canada)`;
            }
        }
        if (item.inputType === 'province') {
            const re = item.allowOptTag ? /^\d+(\s+[a-zA-Z0-9_]{2,6})?$/ : /^\d+$/;
            if (!re.test(val)) {
                return item.allowOptTag ? `「${item.name}」格式应为“省份ID”或“省份ID 国家Tag” (如 151 或 151 TUR)` : `「${item.name}」的省份 ID 应为纯数字 (如 151)`;
            }
        }
        if (item.inputType === 'embrace_pair') {
            if (!/^\d+(\s+[a-zA-Z0-9_-]+)?$/.test(val)) {
                return `「${item.name}」格式应为“省份ID [可选思潮名]” (如 151 或 151 renaissance)`;
            }
        }
        if (item.inputType === 'prov_pair' && !/^\d+\s+-?\d+(\.\d+)?$/.test(val)) {
            return `「${item.name}」格式应为“省份ID 数值” (如 151 ${item.pairDefault||100})`;
        }
        if (item.inputType === 'cot_pair' && !/^[0-3]\s+\d+$/.test(val)) {
            return `「${item.name}」格式应为“等级[0-3] 省份ID” (如 3 151)`;
        }
        if (item.inputType === 'cb_pair' && !/^[a-zA-Z0-9_]+\s+[a-zA-Z0-9_]{2,6}(\s+[a-zA-Z0-9_]{2,6})?$/.test(val)) {
            return `「${item.name}」格式应为“CB代码 目标Tag” (如 cb_conquest FRA)`;
        }
        if (item.inputType === 'num_opt_tag' && !/^-?\d+(\.\d+)?(\s+[a-zA-Z0-9_]{2,6})?$/.test(val)) {
            return `「${item.name}」格式应为“数值”或“数值 附庸Tag” (如 -100 BYZ)`;
        }
        if (item.inputType === 'estate_pair' && !/^[a-zA-Z0-9_]+\s+-?\d+(\.\d+)?$/.test(val)) {
            return `「${item.name}」格式应为“阶层代码 数值” (如 estate_nobles 50)`;
        }
        if (item.inputType === 'idea_pair' && !/^[a-zA-Z0-9_]+(\s+[a-zA-Z0-9_]{2,6})?$/.test(val)) {
            return `「${item.name}」格式应为“理念组代码 [可选Tag]” (如 quantity_ideas)`;
        }
        if (item.inputType === 'leader_pips' && !/^\d+\s+\d+\s+\d+\s+\d+(\s+[a-zA-Z0-9_]{2,6})?$/.test(val)) {
            return `「${item.name}」格式应为“火 冲 机 围 [可选Tag]” (如 6 6 6 6)`;
        }
        if (item.inputType === 'date_str' && !/^\d{4}\.(0?[1-9]|1[0-2])\.(0?[1-9]|[12]\d|3[01])$/.test(val)) {
            return `「${item.name}」日期格式应为 yyyy.mm.dd (如 1500.1.1)`;
        }
        return '';
    }
    const CARD_INPUT_META = {
        none: [false, '无需参数，直接复制生效', true],
        filename: [true, '必填文件名，例如 example.txt'],
        number: [false, '可选：填数值 (或点上方快捷胶囊)'],
        tag: [true, '必填：国家代码 (如 FRA，支持全局联动)'],
        colonize_target: [true, '必填：省份ID 或 殖民大区代码 (如 852 或点胶囊)'],
        optional_tag: [false, '可选：国家代码 (支持全局联动)'],
        optional_prov: [false, '可选：省份ID (留空则随机生成)'],
        embrace_pair: [true, '必填：省份ID [可选思潮名] (如 151 new_world_i)'],
        cot_pair: [true, '必填：等级[0-3] 省份ID (如 3 151)'],
        cb_pair: [true, '必填：CB代码 目标Tag (如 cb_conquest FRA)'],
        num_opt_tag: [false, '可选：数值 [附庸Tag] (如 -100 BYZ)'],
        estate_pair: [true, '必填：阶层代码 数值 (如 estate_nobles 50)'],
        idea_pair: [true, '必填：理念组代码 (如 quantity_ideas)'],
        leader_pips: [true, '必填：火 冲 机 围 (如 6 6 6 6)'],
        date_str: [true, '必填：yyyy.mm.dd (如 1500.1.1)'],
        text: [false, '可选：点上方胶囊或直接输入参数']
    };

    function createCardMeta(trait) {
        const isCustom = Boolean(trait.isCustom);
        const subtypeKey = isCustom ? 'custom' : (STYLE_CONFIG.type[trait.subtype] ? trait.subtype : 'breakthrough');
        const typeCfg = STYLE_CONFIG.type[subtypeKey];
        const polCfg = STYLE_CONFIG.polarity[trait.polarity] || STYLE_CONFIG.polarity.neutral;
        const typeKw = trait.type === 'general' ? '将领' : (trait.type === 'monarch' ? '君主' : (trait.type === 'religion' ? '宗教 转教' : (trait.type === 'event' ? '事件 event 触发' : '破局 魔法 资源')));
        const searchData = `${trait.name} ${trait.cmd} ${typeCfg.label} ${polCfg.label} ${trait.effect} ${typeKw} ${trait.alias||''}`.toLowerCase();
        const cardKey = getCardKey(trait);
        let baseCommand = trait.cmd,
            inputDisabled = false,
            inputRequired = false,
            placeholder = '无需参数，直接复制生效';
        let presets = Array.isArray(trait.presets) ? trait.presets : [],
            isReligion = false;
        if (!isCustom && trait.type === 'monarch') {
            baseCommand = `add_trait ${trait.cmd}`;
            placeholder = '可选：点上方胶囊或填 heir / consort';
            presets = [{
                label: '当前君主',
                val: ''
            }, {
                label: '继承人 heir',
                val: 'heir'
            }, {
                label: '配偶 consort',
                val: 'consort'
            }];
        } else if (!isCustom && trait.type === 'general') {
            baseCommand = `set_leader_trait ${trait.cmd}`;
            inputDisabled = true;
            placeholder = '无需参数，游戏中选中军队即可';
        } else if (!isCustom && trait.type === 'religion') {
            baseCommand = `change_religion ${trait.cmd}`;
            isReligion = true;
            placeholder = '可选：填省份ID或国家代码 (支持全局联动)';
        } else if (!isCustom && trait.type === 'event') {
            baseCommand = `event ${trait.cmd}`;
            inputRequired = trait.inputType === 'optional_prov';
            placeholder = inputRequired ? '必填：填省份ID (省份事件，联动全局省份ID)' : '可选：填国家代码 (留空对本国，支持全局联动)';
        } else {
            const it = trait.inputType || 'none';
            if (it === 'province') {
                inputRequired = true;
                placeholder = trait.allowOptTag ? '必填：省份ID [可选Tag] (如 151，支持全局联动)' : '必填：省份ID (如 151，支持全局联动)';
            } else if (it === 'prov_pair') {
                inputRequired = true;
                placeholder = `必填：省份ID 数值 (如 151 ${trait.pairDefault||100})`;
            } else if (CARD_INPUT_META[it]) {
                [inputRequired, placeholder, inputDisabled = false] = CARD_INPUT_META[it];
            }
        }
        const cmdHead = baseCommand.split(' ')[0].toLowerCase();
        return {
            el: null,
            nameEl: null,
            effectEl: null,
            key: cardKey,
            name: trait.name,
            category: trait.type,
            subtype: trait.subtype || '',
            subtypeKey,
            typeCfg,
            polCfg,
            wikiPage: trait.wikiPage || '',
            branches: trait.branches,
            branchSearch: trait.branches?.map(([,rows])=>rows.map(r=>r[1]).join(' ')).join(' ').toLowerCase(),
            eventSource: trait.eventSource,
            eventVersion: trait.eventVersion,
            pendingEffect: trait.pendingEffect,
            polarity: trait.polarity || 'neutral',
            effect: trait.effect || '',
            cmdHead,
            inputType: trait.inputType || 'none',
            allowExtraArgs: Boolean(trait.allowExtraArgs),
            allowOptTag: Boolean(trait.allowOptTag),
            pairDefault: trait.pairDefault || '',
            minVal: typeof trait.minVal === 'number' ? trait.minVal : null,
            maxVal: typeof trait.maxVal === 'number' ? trait.maxVal : null,
            searchData,
            baseCommand,
            isReligion,
            religionParts: isReligion ? baseCommand.split(' ') : null,
            isCustom,
            required: inputRequired || !!trait.required,
            inputDisabled,
            placeholder: trait.required ? placeholder.replace('可选：','必填：') : (trait.cmd==='fow'?'可选省份 ID，留空切换全图战争迷雾':placeholder),
            presets,
            localInputValue: '',
            input: null,
            clearBtn: null,
            termBox: null,
            toggleBadge: null,
            preview: null,
            previewNodes: null,
            usageBadge: null,
            linkBadge: null,
            presetChips: [],
            favBtn: null,
            copyBtn: null,
            defaultOrder: 0,
            visible: true,
            source: trait,
            syncedGlobalVer: -1,
            highlightQuery: null
        };
    }

    function syncCardDomState(item) {
        if (!item.el) return;
        const isFav = favSet.has(item.key);
        if (item.favBtn && item.favBtn.classList.contains('is-fav') !== isFav) {
            item.favBtn.classList.toggle('is-fav', isFav);
            item.favBtn.title = isFav ? '取消收藏' : '加入收藏';
            item.favBtn.setAttribute('aria-label', isFav ? `取消收藏 ${item.name}` : `收藏 ${item.name}`);
            item.favBtn.setAttribute('aria-pressed', String(isFav));
            setIcon(item.favBtn.querySelector('.ico'), isFav ? '#i-star' : '#i-star-line');
        }
        if (item.toggleBadge) {
            const isOn = activeToggleCmds.has(item.cmdHead);
            item.toggleBadge.classList.toggle('is-on', isOn);
            item.toggleBadge.textContent = isOn ? '开关·已切' : '开关';
        }
        if (item.usageBadge) {
            const uRec = usageStats[item.key];
            const hasCount = uRec && uRec.count > 0;
            if (hasCount) {
                item.usageBadge.textContent = `×${uRec.count}`;
                item.usageBadge.title = `你已使用过 ${uRec.count} 次`;
            }
            item.usageBadge.classList.toggle('is-show', Boolean(hasCount && currentSortMode === 'smart'));
        }
        if (item.input && item.input.value !== item.localInputValue) {
            item.input.value = item.localInputValue;
            syncPresetChips(item);
            item.syncedGlobalVer = -1;
        }
        if (item.syncedGlobalVer !== globalLinkVersion) updatePreview(item);
    }
    // Keep the original token intact for text selection, search, and copy.
    const NUM_VAL_RE = /([+＋−－±-]\s*\d+(?:\.\d+)?[%％]?|\d+(?:\.\d+)?[%％]?)/g;
    const lowerIsBetter = /敌方强攻|本地提升发展度修正|花费|费用|成本|维护|造价|耗时|时间|冷却|损耗|叛乱|动乱|土著暴乱|自治度|厌战|通胀|通货膨胀|腐败|独立倾向|独倾|侵略扩张|过度扩张|分离主义|利率|利息|枯竭|威望衰[减退]|传统衰[减退]|(?:减少|承受|受到|所受|遭受|所遭).{0,8}(?:伤害|打击)|伤害承受|士气打击|战争分数|战分|外交吞并|造核|洗文化|荒废|不正当的?要求|末日值|惩罚|整合所需年数|被联统国合并年数|秘密行动对关系的影响|^AE(?:影响)?$|^(?:顾问|科技|理念|外吞|降自治|降叛乱|降维护)$/i;
    const higherExceptions = /敌(?:人|军|方|对).{0,6}(?:损耗|登陆时间)|(?:镇压|支持)叛乱效率|叛乱支持效率|(?:通胀|通货膨胀|腐败度?|厌战度?|自治度?|荒废度?)(?:减量|衰减|降低速度)|损耗减免|伤害减免|造核速度|招募速度|造船速度|外交吞并速度|自治领地数量|对抗(?:叛乱|腐败)/;
    const unsignedStat = /^点?\s*(?:个?行政点|外交点|军事点|君主点|金币|金钱|年收入|威望|稳定度|正统性|基础(?:税收|生产|人力)|叛乱度|厌战度|通货膨胀|腐败度|天命|专制度|忠诚度|陆军传统|海军传统|人力|训练度|士气|射击伤害|冲击伤害|侵略扩张|行政效率|陆军士气|海军士气|造核花费|发展成本|设立修会花费|税收|外交声誉|每年威望|船只耐久度|作战能力|所受伤害|伤害)/;

    function classifyNumToken(text, start, end, token) {
        const signed = /^[+＋−－±-]/.test(token);
        const negative = /^[−－-]/.test(token);
        if (token.startsWith('±') || !parseFloat(token.replace(/^[+＋−－-]\s*/,''))) return null;
        const prefix = text.slice(Math.max(0,start-90),start);
        const suffix = text.slice(end,end+62);
        const boundary = /[，,、；;。｜|·/！!?？\n]/;
        let left = prefix.split(boundary).pop().split(/[+＋−－-]\s*\d+(?:\.\d+)?[%％]?/).pop().trim();
        let right = suffix.split(boundary)[0].split(/[+＋−－-]\s*\d|如果|若该|（|\(/)[0].trim();
        left = left.replace(/^.*[）)]/,'').replace(/[（(：:\s]+$/,'').trim();
        // Exclude version numbers, ranges, numeric requirements and command examples.
        if (signed && (/[0-9_.]$/.test(prefix) || /(?:输入|填|如|例如|参数|如\s*\d+|战斗骰子|command)\s*$/i.test(prefix) || /^(?:恢复随机|清零|降自治)/.test(right))) return null;
        if (/(?:需要|低于|高于|至少|达到|不超过|上限为|最高为|条件为|≥|≤|[<>])\s*$/.test(prefix)) return null;
        let down = negative;
        if (!signed) {
            if (/[\d.\w]/.test(prefix.slice(-1)) || !unsignedStat.test(right)) return null;
            if (/(?:支付|消耗|花费|损失|失去|扣除|扣掉|扣|付出|可用|或以|换掉|和约|降低|减免|减少|减去|削减)\s*$/.test(prefix)) down = true;
            else if (!/(?:获得|得到|增加|增添|增益|奖励|换取|提高|提供|提升|给予|加|带来|增加了|得到的|给予的)\s*$/.test(prefix)) return null;
            right = right.match(unsignedStat)[0];
            left = '';
        }
        // Project descriptions usually put the number first. Events and policies usually put it last.
        let label = left;
        if (!label || /^(?:区域|全国|本省|全局|省份|当地|本地|可选|获得|增加|给予|降低|减少|提高|额外|提供|以及|另有|有|或|并)$/.test(label) || /(?:获得|得到|增加|提供|带来|额外|提高|给予|受到|降低|减少|可获|即得)$/.test(label)) {
            label = right || left;
            if (/受到$/.test(left)) label = '受到'+right;
        }
        if (!label && /·\s*$/.test(prefix)) label=prefix.replace(/·\s*$/,'').split(boundary).pop();
        label=label.replace(/\s+/g,'').replace(/^.*[（(：:](?=.{3,}$)/,'');
        if (/^(?:以|可用|消耗|支付|损失|扣除|失去)$/.test(label)) return 'neg';
        if (/^(?:~|～|至)/.test(right) && !left) return null;
        const inverse = !higherExceptions.test(label) && lowerIsBetter.test(label);
        return inverse === down ? 'pos' : 'neg';
    }
    function appendSearchText(parent, txt, re) {
        if (!txt) return;
        if (!re) {
            parent.appendChild(document.createTextNode(txt));
            return;
        }
        const parts = txt.split(re);
        if (parts.length <= 1) {
            parent.appendChild(document.createTextNode(txt));
            return;
        }
        for (let p = 0; p < parts.length; p++) {
            if (!parts[p]) continue;
            if (p % 2 === 1) {
                const mk = document.createElement('mark');
                mk.className = 'search-hl';
                mk.textContent = parts[p];
                parent.appendChild(mk);
            } else {
                parent.appendChild(document.createTextNode(parts[p]));
            }
        }
    }

    function buildRichEffectFrag(rawText, re) {
        const frag = document.createDocumentFragment();
        if (!rawText) return frag;
        NUM_VAL_RE.lastIndex = 0;
        let last = 0,
            m;
        while ((m = NUM_VAL_RE.exec(rawText)) !== null) {
            const s = m.index,
                tok = m[1],
                e = s + tok.length;
            const pol = classifyNumToken(rawText, s, e, tok);
            if (!pol) continue;
            if (s > last) appendSearchText(frag, rawText.slice(last, s), re);
            const sp = document.createElement('span');
            sp.className = `val-num is-${pol}`;
            sp.title = pol === 'pos' ? '有利效果' : '不利效果';
            appendSearchText(sp, tok, re);
            frag.appendChild(sp);
            last = e;
        }
        if (last < rawText.length) appendSearchText(frag, rawText.slice(last), re);
        return frag;
    }

    function setEffectRichText(node, rawText, re) {
        if (!node) return;
        const s = rawText == null ? '' : String(rawText);
        try {
            node.replaceChildren(buildRichEffectFrag(s, re));
            if (re) node.dataset.hlActive = '1';
            else delete node.dataset.hlActive;
        } catch (_) {
            node.textContent = s;
            delete node.dataset.hlActive;
        }
    }

    function ensureCardEl(item) {
        if (item.el) {
            syncCardDomState(item);
            return item.el;
        }
        const {
            isCustom,
            subtypeKey,
            typeCfg,
            polCfg,
            key: cardKey,
            name,
            effect,
            baseCommand,
            cmdHead,
            inputDisabled,
            required: inputRequired,
            placeholder,
            presets
        } = item;
        const isFav = favSet.has(cardKey);
        const favBtn = el('button', {
            type: 'button',
            cls: isFav ? 'icon-action-btn fav-btn is-fav' : 'icon-action-btn fav-btn',
            title: isFav ? '取消收藏' : '加入收藏',
            'aria-label': isFav ? `取消收藏 ${name}` : `收藏 ${name}`,
            'aria-pressed': String(isFav)
        }, createIcon(isFav ? '#i-star' : '#i-star-line'));
        const nameEl = el('h3', {
            cls: 'card-name'
        }, name);
        const header = el('div', {
            cls: 'card-header'
        }, nameEl, el('div', {
            cls: 'card-top-right'
        }, el('span', {
            cls: `pill ${typeCfg.bgClass} ${typeCfg.colorClass}`
        }, createIcon(typeCfg.icon), typeCfg.label), favBtn, el('button', {
            type: 'button',
            cls: 'icon-action-btn queue-add-btn',
            title: '加入底部临时待执行队列',
            'aria-label': `将 ${name} 加入临时队列`
        }, createIcon('#i-plus')), isCustom && el('button', {
            type: 'button',
            cls: 'icon-action-btn is-del del-custom-btn',
            title: '删除自定义指令',
            'aria-label': `删除自定义指令 ${name}`
        }, createIcon('#i-trash'))));
        let toggleBadge = null,
            warnBadge = null;
        if (!isCustom && TOGGLE_CMD_SET.has(cmdHead)) {
            const isOn = activeToggleCmds.has(cmdHead);
            toggleBadge = el('span', {
                cls: 'cmd-badge is-toggle' + (isOn ? ' is-on' : ''),
                title: '控制台开关指令：再次输入即可关闭'
            }, isOn ? '开关·已切' : '开关');
        } else if (!isCustom && WARN_CMD_SET.has(cmdHead)) {
            warnBadge = el('span', {
                cls: 'cmd-badge is-warn',
                title: '高风险或对敌我双方同时生效的指令'
            }, '⚠ 慎用');
        }
        const uRec = usageStats[cardKey];
        const usageBadge = el('span', {
            cls: 'usage-badge' + (uRec && uRec.count > 0 && currentSortMode === 'smart' ? ' is-show' : ''),
            title: uRec && uRec.count > 0 ? `你已使用过 ${uRec.count} 次` : null
        }, uRec && uRec.count > 0 ? `×${uRec.count}` : '');
        const linkBadge = el('span', {
            cls: 'global-link-badge'
        });
        const beforeNode = document.createTextNode(baseCommand),
            argSpan = el('span', {
                hidden: true
            }),
            afterNode = document.createTextNode('');
        const preview = el('code', {
            cls: `cmd-preview ${polCfg.codeClass}`
        }, beforeNode, argSpan, afterNode);
        const termBox = el('div', {
            cls: 'terminal-box',
            title: '点击黑框直接复制当前指令（可划词选中）'
        }, el('div', {
            cls: 'terminal-bar'
        }, el('div', {
            cls: 'terminal-dots',
            'aria-hidden': 'true'
        }, ['dot-red', 'dot-yellow', 'dot-green'].map((c) => el('span', {
            cls: `dot ${c}`
        }))), el('div', {
            cls: 'terminal-meta'
        }, toggleBadge, warnBadge, el('span', {
            cls: 'term-copy-hint'
        }, '点击复制'), usageBadge, linkBadge)), preview);
        const presetChips = [];
        let presetRow = null;
        if (presets.length > 0) {
            const shouldCollapse = presets.length > 6;
            presets.forEach((p, idx) => {
                const isObj = typeof p !== 'string',
                    v = isObj ? p.val : p,
                    extra = shouldCollapse && idx >= 6;
                const chip = el('button', {
                    type: 'button',
                    cls: 'preset-chip' + (extra ? ' is-extra-hidden' : '') + (v === '' ? ' is-active' : ''),
                    data: extra ? {
                        val: v,
                        extraChip: '1'
                    } : {
                        val: v
                    }
                }, isObj ? p.label : p);
                presetChips.push(chip);
            });
            presetRow = el('div', {
                cls: 'preset-row'
            }, presetChips, shouldCollapse && el('button', {
                type: 'button',
                cls: 'preset-more-btn',
                data: {
                    togglePresets: '1',
                    total: String(presets.length)
                },
                'aria-expanded': 'false'
            }, `展开全部 (${presets.length})`));
        }
        const input = el('input', {
            type: 'text',
            cls: 'target-id-input',
            maxLength: 160,
            placeholder,
            autocomplete: 'off',
            spellcheck: false,
            'aria-label': `${name} 参数`,
            disabled: inputDisabled,
            required: inputRequired
        });
        if (item.localInputValue) input.value = item.localInputValue;
        const clearBtn = !inputDisabled ? el('button', {
            type: 'button',
            cls: 'input-clear-btn',
            title: '清空局部参数（恢复全局联动）',
            'aria-label': `清空 ${name} 参数`
        }, createIcon('#i-x')) : null;
        const copyBtn = el('button', {
            type: 'button',
            cls: 'copy-btn'
        }, createIcon('#i-copy'), el('span', {
            cls: 'btn-text'
        }, '复制代码'));
        const effectEl = el('p', {
            cls: `card-effect ${polCfg.colorClass}`
        });
        setEffectRichText(effectEl, effect, null);
        const card = el('article', {
            cls: 'trait-card',
            title: `${name}：${effect}`,
            data: {
                accent: subtypeKey,
                pol: item.polarity
            }
        }, header, effectEl, termBox, el('div', {
            cls: 'card-footer'
        }, presetRow, el('div', {
            cls: inputDisabled ? 'input-wrap' : 'input-wrap has-clear'
        }, createIcon('#i-term', 'input-icon'), input, clearBtn), copyBtn));
        if (item.branches?.length) {
            const title = item.pendingEffect ? '查看待核说明' : '查看效果与数值 · '+item.branches.length+' 段';
            const details = el('details',{cls:'ev-breakdown',on:{click:e=>e.stopPropagation(),keydown:e=>e.stopPropagation()}},
                el('summary',{},title));
            details.addEventListener('toggle',()=>{
                if(!details.open) return;
                const panel=el('div',{cls:'ev-panel',tabIndex:0});
                if(!item.pendingEffect) panel.append(el('p',{},item.eventSource ?
                    '以下为专题摘要。可用分支受游戏版本和实际条件限制。' :
                    '按资料页顺序列出。缩进表示条件或作用对象，各选项分开计算。游戏版本和 DLC 可能影响可用选项。'));
                for(const [label,rows] of item.branches){
                    const section=el('section',{},el('strong',{},label));
                    for(const [level,raw] of rows){
                        const line=el('div',{cls:'ev-line',css:'margin-inline-start:'+Math.min(level,10)*.65+'em'});
                        setEffectRichText(line,raw,item.branchRegex || null);
                        section.append(line);
                    }
                    panel.append(section);
                }
                const href=item.eventSource ? 'https://eu4.paradoxwikis.com/'+item.eventSource :
                    'https://eu4.parawikis.com/zh-hans/'+encodeURIComponent(item.wikiPage);
                const source=item.eventSource?'官方 Wiki · '+item.eventSource.replaceAll('_',' '):
                    '中文社区百科 · '+item.wikiPage+' '+(item.eventVersion||'');
                panel.append(el('a',{href,target:'_blank',rel:'noopener noreferrer'},source+' ↗'));
                details.querySelector('.ev-panel')?.remove();
                details.append(panel);
            });
            effectEl.after(details);
        }
        item.el = card;
        item.nameEl = nameEl;
        item.effectEl = effectEl;
        item.input = input;
        item.clearBtn = clearBtn;
        item.termBox = termBox;
        item.toggleBadge = toggleBadge;
        item.preview = preview;
        item.previewNodes = {
            before: beforeNode,
            arg: argSpan,
            after: afterNode
        };
        item.usageBadge = usageBadge;
        item.linkBadge = linkBadge;
        item.presetChips = presetChips;
        item.favBtn = favBtn;
        item.copyBtn = copyBtn;
        cardMap.set(card, item);
        if (item.localInputValue) syncPresetChips(item);
        updatePreview(item);
        return card;
    }

    function init() {
        function armyPrefs(raw, strict = false) {
            return readPrefs(raw, {
                tech: [16, techValue],
                mode: ['standard', modeValue],
                ownInf: [60, countValue],
                ownCav: [4, countValue],
                ownArt: [30, countValue],
                ratioPct: [50, within(50, 100)],
                infCa: [0, ability],
                cavCa: [0, ability],
                artCa: [0, ability],
                flatTerrain: [false, bool],
                terrain: ['flat', choice('flat', 'rough', 'mountain')],
                discipline: [100, within(80, 160, true)],
                supplyLimit: [0, within(0, 120)],
                tmode: ['key', tableValue],
                techGroup: ['western', x => typeof x === 'string' && own(UNIT_TECH_GROUPS, x)],
                fortLv: [2, within(1, 9)],
                napoleon: [false, bool],
                siegePolicy: [false, bool]
            }, strict);
        }

        function navyPrefs(raw, strict = false) {
            return readPrefs(raw, {
                domain: ['land', choice('navy', 'land')],
                tech: [15, techValue],
                sea: ['open', choice('open', 'coastal', 'inland')],
                mode: ['standard', modeValue],
                ownHeavy: [12, countValue],
                ownGalley: [10, countValue],
                ownLight: [20, countValue],
                ownTrans: [20, countValue],
                admMan: [3, within(0, 6)],
                widthMod: [0, within(-30, 100)],
                dur: [0, within(-20, 100)],
                heavyCa: [0, ability],
                galleyCa: [0, ability],
                flagship: [true, bool],
                tmode: ['key', tableValue],
                blockadeDev: [60, within(3, 999)],
                landStack: [34, within(1, 300)]
            }, strict);
        }

        function policyLimit(ids,category) {
            return 3 + Number(category === 'dip' && ids.includes('court_ideas'));
        }
        function plannerPrefs(raw, strict = false) {
            const p = readPrefs(raw, {
                ideas: [
                    ['diplomatic_ideas', 'administrative_ideas', 'offensive_ideas', 'quality_ideas'], Array.isArray
                ],
                policies: [
                    [], Array.isArray
                ],
                rule50: [true, bool],
                withTech: [false, bool],
                useGlobalTag: [false, bool]
            }, strict);
            const ids = [...new Set(p.ideas.slice(0, 8).filter(x => typeof x === 'string' && own(IDEA_GROUP_BY_ID, x)))];
            if (strict) need(ids.length === p.ideas.length && p.policies.length <= POLICIES_DB.length);
            const valid = new Map(POLICIES_DB.filter(x => ids.includes(x.a) && ids.includes(x.b)).map(x => [x.id, x.cat]));
            const n = {
                adm: 0,
                dip: 0,
                mil: 0
            };
            const policies = [...new Set(p.policies.slice(0, POLICIES_DB.length))].filter(x => valid.has(x) && ++n[valid.get(x)] <= policyLimit(ids,valid.get(x)));
            if (strict) need(p.policies.every(x => typeof x === 'string' && POLICIES_DB.some(row => row.id === x)));
            return {
                ...p,
                ideas: ids,
                policies
            };
        }
        document.addEventListener('keydown', e => {
            if (e.isComposing || e.keyCode === 229) e.stopPropagation();
        }, true);
        const nav = document.querySelector('.top-nav');
        if (nav && window.ResizeObserver) {
            const syncInset = () => document.documentElement.style.setProperty('--nav-inset', getComputedStyle(nav).position === 'sticky' ? nav.offsetHeight + 'px' : '0px');
            new ResizeObserver(syncInset).observe(nav);
            syncInset();
        }
        const grid = $('traitsGrid'),
            searchInput = $('searchInput'),
            clearSearchBtn = $('clearSearchBtn');
        const filterContainer = $('filterContainer');
        const filterBtns = Array.from(filterContainer.querySelectorAll('.segment-btn'));
        const favCountBadge = $('favCountBadge'),
            noResult = $('noResult'),
            resultsCount = $('resultsCount');
        const globalTagInput = $('globalTagInput'),
            globalProvInput = $('globalProvInput'),
            globalTagWrap = $('globalTagWrap');
        const globalProvWrap = $('globalProvWrap'),
            toggleGlobalLinkBtn = $('toggleGlobalLinkBtn'),
            globalLinkText = $('globalLinkText');
        const clearGlobalBtn = $('clearGlobalBtn');
        const searchFab = $('searchFab'),
            backTopFab = $('backTopFab');
        const scrollToPageTop = () => window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
        $('scrollTopBtn').addEventListener('click', scrollToPageTop);
        backTopFab.addEventListener('click', scrollToPageTop);
        searchFab.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
            setTimeout(() => {
                searchInput.focus();
                searchInput.select();
            }, 180);
        });
        const topNavEl = document.querySelector('.top-nav');
        let scrollTicking = false,
            lastShowFab = null,
            lastScrolledNav = null;
        const syncBackTop = () => {
            const y = window.scrollY;
            const show = y > 400;
            if (show !== lastShowFab) {
                lastShowFab = show;
                backTopFab.classList.toggle('is-visible', show);
                searchFab.classList.toggle('is-visible', show);
            }
            const scr = y > 24;
            if (topNavEl && scr !== lastScrolledNav) {
                lastScrolledNav = scr;
                topNavEl.classList.toggle('is-scrolled', scr);
            }
            scrollTicking = false;
        };
        const appSidebar = $('appSidebar'),
            sidebarBackdrop = $('sidebarBackdrop'),
            sidebarBrandSlot = $('sidebarBrandSlot');
        const mobileBrandSlot = $('mobileBrandSlot'),
            sidebarCatSection = $('sidebarCatSection'),
            sidebarFilterSlot = $('sidebarFilterSlot');
        const mobileFilterSlot = $('mobileFilterSlot'),
            toggleSidebarBtn = $('toggleSidebarBtn'),
            openMobileSidebarBtn = $('openMobileSidebarBtn');
        const closeSidebarBtn = $('closeSidebarBtn'),
            brandBtnEl = $('scrollTopBtn');
        const mqSidebarDesktop = window.matchMedia('(min-width: 1100px)');
        let isSidebarCollapsed = loadStorage(STORAGE_KEYS.sidebarCollapsed, false) === true;

        function applyDesktopSidebarState(collapsed, persist = true) {
            isSidebarCollapsed = Boolean(collapsed);
            document.body.classList.toggle('sidebar-collapsed', isSidebarCollapsed);
            if (toggleSidebarBtn) {
                toggleSidebarBtn.setAttribute('aria-pressed', String(isSidebarCollapsed));
                toggleSidebarBtn.title = isSidebarCollapsed ? '展开左侧工作台 (Alt+B)' : '收起左侧工作台 (Alt+B)';
            }
            if (persist) saveStorage(STORAGE_KEYS.sidebarCollapsed, isSidebarCollapsed);
        }
        applyDesktopSidebarState(isSidebarCollapsed, false);
        let pageScrollLocked = false,
            lockedScrollY = 0,
            setScrollBlockActive = null;

        function syncPageScrollLock() {
            const hasModal = !!document.querySelector('.overlay.is-open');
            const hasMobSide = !!(appSidebar && appSidebar.classList.contains('is-mobile-open'));
            const shouldLock = hasModal || hasMobSide;
            document.body.classList.toggle('modal-open', hasModal);
            if (shouldLock && !pageScrollLocked) {
                lockedScrollY = window.scrollY || document.documentElement.scrollTop || 0;
                document.documentElement.style.setProperty('--lock-scroll-y', `${lockedScrollY}px`);
                document.documentElement.classList.add('scroll-locked');
                document.body.classList.add('scroll-locked');
                pageScrollLocked = true;
                if (typeof setScrollBlockActive === 'function') setScrollBlockActive(true);
            } else if (!shouldLock && pageScrollLocked) {
                document.documentElement.classList.remove('scroll-locked');
                document.body.classList.remove('scroll-locked');
                document.documentElement.style.removeProperty('--lock-scroll-y');
                pageScrollLocked = false;
                if (typeof setScrollBlockActive === 'function') setScrollBlockActive(false);
                const prevBehavior = document.documentElement.style.scrollBehavior;
                document.documentElement.style.scrollBehavior = 'auto';
                window.scrollTo(0, lockedScrollY);
                requestAnimationFrame(() => {
                    document.documentElement.style.scrollBehavior = prevBehavior;
                });
            }
        }
        const mqCoarsePointer = window.matchMedia('(pointer: coarse)');

        function safeFocus(el, forceOnTouch = false) {
            if (!el || typeof el.focus !== 'function') return;
            if (mqCoarsePointer.matches && !forceOnTouch) return;
            try {
                el.focus({
                    preventScroll: true
                });
            } catch (_) {
                try {
                    el.focus();
                } catch (__) {}
            }
        }

        function closeMobileSidebar() {
            if (appSidebar) appSidebar.classList.remove('is-mobile-open');
            if (sidebarBackdrop) sidebarBackdrop.classList.remove('is-open');
            syncPageScrollLock();
        }

        function openMobileSidebar() {
            if (typeof closeGlobalDropdowns === 'function') closeGlobalDropdowns();
            if (typeof closeHistory === 'function') closeHistory();
            if (typeof closeToggleGuard === 'function') closeToggleGuard();
            if (appSidebar) appSidebar.classList.add('is-mobile-open');
            if (sidebarBackdrop) sidebarBackdrop.classList.add('is-open');
            syncPageScrollLock();
        }
        if (toggleSidebarBtn) {
            toggleSidebarBtn.addEventListener('click', () => {
                applyDesktopSidebarState(!isSidebarCollapsed, true);
            });
        }
        if (openMobileSidebarBtn) openMobileSidebarBtn.addEventListener('click', openMobileSidebar);
        if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', closeMobileSidebar);
        if (sidebarBackdrop) sidebarBackdrop.addEventListener('click', closeMobileSidebar);
        if (appSidebar) {
            appSidebar.addEventListener('click', (e) => {
                if (e.target.closest('button') && !mqSidebarDesktop.matches) closeMobileSidebar();
            });
        }

        function syncSidebarSlots() {
            if (mqSidebarDesktop.matches) {
                if (brandBtnEl && sidebarBrandSlot) sidebarBrandSlot.appendChild(brandBtnEl);
                if (sidebarCatSection) sidebarCatSection.style.display = '';
                if (sidebarFilterSlot) sidebarFilterSlot.appendChild(filterContainer);
                closeMobileSidebar();
            } else {
                if (brandBtnEl && mobileBrandSlot) mobileBrandSlot.appendChild(brandBtnEl);
                if (sidebarCatSection) sidebarCatSection.style.display = 'none';
                if (mobileFilterSlot) mobileFilterSlot.appendChild(filterContainer);
            }
        }
        syncSidebarSlots();
        if (mqSidebarDesktop.addEventListener) {
            mqSidebarDesktop.addEventListener('change', syncSidebarSlots);
        } else if (mqSidebarDesktop.addListener) {
            mqSidebarDesktop.addListener(syncSidebarSlots);
        }
        let hasSavedCollapsed = false;
        try {
            hasSavedCollapsed = localStorage.getItem(STORAGE_KEYS.collapsed) !== null;
        } catch (_) {}
        const savedHeroes = hasSavedCollapsed ? loadStorage(STORAGE_KEYS.collapsed, null) : null;
        const collapsedHeroes = isRecord(savedHeroes) ? {
            guide: savedHeroes.guide === true,
            events: savedHeroes.events === true
        } : {
            guide: true,
            events: true
        };
        document.querySelectorAll('[data-collapse-hero]').forEach((btn) => {
            const key = btn.dataset.collapseHero;
            const panel = btn.closest('.hero-panel');
            const section = btn.closest('.hero-section');
            if (!panel) return;
            const applyCol = (isCol) => {
                panel.classList.toggle('is-collapsed', isCol);
                if (section) section.classList.toggle('is-hero-expanded', !isCol);
                btn.textContent = isCol ? '展开 ▼' : '收起 ▲';
                btn.setAttribute('aria-expanded', String(!isCol));
            };
            applyCol(Boolean(collapsedHeroes && collapsedHeroes[key]));
            btn.addEventListener('click', () => {
                const next = !panel.classList.contains('is-collapsed');
                collapsedHeroes[key] = next;
                saveStorage(STORAGE_KEYS.collapsed, collapsedHeroes);
                applyCol(next);
            });
        });
        document.querySelectorAll('.debug-code, .hero-section .inline-code').forEach((el) => {
            const txt = (el.textContent || '').trim();
            const isCopyable = el.classList.contains('debug-code') || el.classList.contains('is-red') || /^(event |add_trait|set_leader_trait|change_religion)/.test(txt);
            if (!isCopyable) return;
            el.classList.add('click-copy-code');
            el.title = `点击复制 ${txt}`;
            el.setAttribute('role', 'button');
            el.setAttribute('tabindex', '0');
            const copyGuideCode = async () => {
                try {
                    await copyText(txt);
                    pushHistory(txt, resolveCommandNote(txt));
                    showToast(`已复制：${txt}`);
                } catch (_) {
                    showToast('复制失败，请手动复制', true);
                }
            };
            el.addEventListener('click', copyGuideCode);
            el.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    copyGuideCode();
                }
            });
        });
        const toggleAutoCopyBtn = $('toggleAutoCopyBtn'),
            autoCopyBtnText = $('autoCopyBtnText');
        let autoCopyOnChip = loadStorage(STORAGE_KEYS.autoCopy, false) === true;

        function syncAutoCopyUI() {
            toggleAutoCopyBtn.classList.toggle('is-warn', autoCopyOnChip);
            toggleAutoCopyBtn.setAttribute('aria-pressed', String(autoCopyOnChip));
            autoCopyBtnText.textContent = autoCopyOnChip ? '点选即复制:开' : '点选即复制';
        }
        toggleAutoCopyBtn.addEventListener('click', () => {
            autoCopyOnChip = !autoCopyOnChip;
            saveStorage(STORAGE_KEYS.autoCopy, autoCopyOnChip);
            syncAutoCopyUI();
            showToast(autoCopyOnChip ? '已开启：点击快捷胶囊将直接填入并复制' : '已关闭：点击快捷胶囊仅填入参数');
        });
        syncAutoCopyUI();
        const openKbdModalBtn = $('openKbdModalBtn');
        openKbdModalBtn.addEventListener('click', () => openModal('kbdModalOverlay', openKbdModalBtn));
        window.addEventListener('scroll', () => {
            if (!scrollTicking) {
                scrollTicking = true;
                requestAnimationFrame(syncBackTop);
            }
        }, {
            passive: true
        });
        syncBackTop();
        const EVENT_SUBFILTER_GROUPS = {
            'grp:mil': new Set(['ev_army', 'ev_navy', 'ev_idea_mil', 'ev_idea_adm']),
            'grp:pol': new Set(['ev_core', 'ev_diplo', 'ev_hre_rev', 'ev_gov', 'ev_econ', 'ev_estate']),
            'grp:ruler': new Set(['ev_ruler', 'ev_consort', 'ev_trait', 'ev_women', 'ev_advisor', 'ev_price', 'ev_goods']),
            'grp:region': new Set(['ev_eu_west', 'ev_eu_hre', 'ev_eu_east', 'ev_mena', 'ev_india', 'ev_africa', 'ev_eastasia', 'ev_sea_oce', 'ev_americas']),
            'grp:rel': new Set(['ev_religion', 'ev_colonial', 'ev_disaster'])
        };
        let currentEventSubfilter = 'all';
        const eventSubfilterBar = $('eventSubfilterBar');
        const subfilterBtns = Array.from(eventSubfilterBar.querySelectorAll('.subfilter-btn'));
        $('jumpToEventsBtn').addEventListener('click', () => {
            const evTab = filterContainer.querySelector('[data-filter="event"]');
            if (evTab) evTab.click();
            eventSubfilterBar.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        });
        eventSubfilterBar.addEventListener('click', (e) => {
            const btn = e.target.closest('.subfilter-btn');
            if (!btn) return;
            const nextSub = btn.dataset.subfilter;
            if (nextSub === currentEventSubfilter) return;
            subfilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
            currentEventSubfilter = nextSub;
            updateDisplay();
        });
        const eventRunnerMode = $('eventRunnerMode'),
            eventRunnerId = $('eventRunnerId'),
            eventRunnerTarget = $('eventRunnerTarget');
        const eventRunnerPreview = $('eventRunnerPreview'),
            eventRunnerCopyBtn = $('eventRunnerCopyBtn');

        function eventRunnerValue() {
            const mode = eventRunnerMode.value === 'testevent' ? 'testevent' : 'event';
            const id = eventRunnerId.value.trim(),
                local = eventRunnerTarget.value.trim();
            if (!/^[a-z0-9_-]+(?:\.[a-z0-9_-]+)*$/i.test(id)) return {
                field: eventRunnerId,
                error: '请输入有效事件 ID，如 9469 或 flavor_spa.3716'
            };
            const key = id.toLowerCase(),
                prov = PROVINCE_EVENT_IDS.has(key);
            const country = !prov && cmdIndex.byEventId.has(key);
            const target = local || (globalLinkEnabled && mode === 'event' ? (prov ? globalProv : (country ? globalTag : '')) : '');
            if (prov && mode==='event' && !target) return {field:eventRunnerTarget,error:'此事件需要省份 ID，请填写目标或联动全局省份'};
            if (target) {
                const isId = /^\d{1,6}$/.test(target) && Number(target) > 0;
                const isTag = /^(?:[a-z][a-z0-9]{2}|K100)$/i.test(target);
                if (prov && !isId) return {
                    field: eventRunnerTarget,
                    error: '省份事件需要有效的数字省份 ID'
                };
                if (country && !isTag) return {
                    field: eventRunnerTarget,
                    error: '国家事件需要有效的国家代码'
                };
                if (!isId && !isTag) return {
                    field: eventRunnerTarget,
                    error: '请检查事件目标的国家代码或省份 ID'
                };
            }
            return {
                cmd: [mode, id, target].filter(Boolean).join(' ')
            };
        }

        function updateEventRunnerPreview() {
            const {
                cmd,
                error
            } = eventRunnerValue();
            eventRunnerPreview.textContent = cmd || (eventRunnerId.value.trim() ? error : eventRunnerMode.value + ' <事件ID>');
        }

        function runEvent(queue) {
            const {
                cmd,
                field,
                error
            } = eventRunnerValue();
            if (!cmd) {
                field.focus();
                showToast(error, true);
                return;
            }
            const note = resolveCommandNote(cmd);
            if (queue) addToExecQueue(cmd, cmd, note);
            else handleCopyButton(cmd, eventRunnerCopyBtn, note);
        }
        for (const input of [eventRunnerMode, eventRunnerId, eventRunnerTarget]) {
            input.addEventListener('input', updateEventRunnerPreview);
            input.addEventListener('change', updateEventRunnerPreview);
            if (input !== eventRunnerMode) input.addEventListener('keydown', e => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    runEvent(false);
                }
            });
        }
        eventRunnerCopyBtn.addEventListener('click', () => runEvent(false));
        $('eventRunnerQueueBtn').addEventListener('click', () => runEvent(true));
        const sampleQueriesBar = $('sampleQueriesBar');
        if (sampleQueriesBar) {
            sampleQueriesBar.addEventListener('click', (e) => {
                const btn = e.target.closest('[data-sample-q]');
                if (!btn) return;
                const q = btn.dataset.sampleQ || '';
                clearTimeout(searchTimer);
                searchInput.value = q;
                clearSearchBtn.classList.toggle('is-visible', q.length > 0);
                currentSearch = q.trim().toLowerCase();
                updateDisplay();
                renderSmartIntentBar(q);
                searchInput.focus();
            });
        } [$('eventsGridPrimary'), historyList].forEach((el) => {
            el.addEventListener('click', (e) => {
                const qBtn = e.target.closest('[data-queue-cmd]');
                if (qBtn) {
                    addToExecQueue(qBtn.dataset.queueCmd, qBtn.dataset.queueName || qBtn.dataset.queueCmd, qBtn.dataset.queueNote || '');
                    return;
                }
                const btn = e.target.closest('.event-copy-btn');
                if (btn && btn.dataset.copy) handleCopyButton(btn.dataset.copy, btn, btn.dataset.note || '');
            });
        });

        function updateFavBadge() {
            favCountBadge.textContent = String(favSet.size);
        }
        const globalTagBadge = $('globalTagBadge'),
            globalProvBadge = $('globalProvBadge'),
            clearGlobalTagBtn = $('clearGlobalTagBtn');
        const clearGlobalProvBtn = $('clearGlobalProvBtn');
        clearGlobalTagBtn.addEventListener('click', () => {
            globalTagInput.value = '';
            globalTag = '';
            tagAcItems = [];
            closeGlobalDropdowns();
            contextBarHiddenForKey = '';
            refreshGlobalLinkedPreviews();
            renderRecentTargets();
            globalTagInput.focus();
        });
        clearGlobalProvBtn.addEventListener('click', () => {
            globalProvInput.value = '';
            globalProv = '';
            provAcItems = [];
            closeGlobalDropdowns();
            contextBarHiddenForKey = '';
            refreshGlobalLinkedPreviews();
            renderRecentTargets();
            globalProvInput.focus();
        });

        function updateGlobalFieldStyles() {
            globalTagWrap.classList.toggle('is-active', globalLinkEnabled && Boolean(globalTag));
            globalProvWrap.classList.toggle('is-active', globalLinkEnabled && Boolean(globalProv));
            globalTagWrap.classList.toggle('is-paused', !globalLinkEnabled);
            globalProvWrap.classList.toggle('is-paused', !globalLinkEnabled);
            toggleGlobalLinkBtn.classList.toggle('is-warn', globalLinkEnabled);
            toggleGlobalLinkBtn.classList.toggle('is-ghost', !globalLinkEnabled);
            toggleGlobalLinkBtn.setAttribute('aria-pressed', String(globalLinkEnabled));
            globalLinkText.textContent = globalLinkEnabled ? '联动开启' : '联动暂停';
            const tagCn = globalTag ? (COUNTRY_TAG_MAP[globalTag] || describeDynamicTag(globalTag)) : '';
            globalTagBadge.textContent = tagCn;
            globalTagBadge.classList.toggle('is-show', Boolean(tagCn));
            clearGlobalTagBtn.classList.toggle('is-show', Boolean(globalTag || globalTagInput.value.trim()));
            const provCn = globalProv ? (PROV_NAME_MAP[globalProv] || '') : '';
            globalProvBadge.textContent = provCn;
            globalProvBadge.classList.toggle('is-show', Boolean(provCn));
            clearGlobalProvBtn.classList.toggle('is-show', Boolean(globalProv || globalProvInput.value.trim()));
        }
        const GLOBAL_LINK_INPUT_TYPES = new Set(['tag', 'optional_tag', 'province', 'optional_prov', 'colonize_target', 'prov_pair', 'embrace_pair', 'cot_pair']);
        let globalLinkedCards = [];

        function refreshGlobalLinkedPreviews() {
            globalLinkVersion++;
            updateGlobalFieldStyles();
            updateEventRunnerPreview();
            renderComboDock();
            renderContextSmartBar();
            if (currentSearch) renderSmartIntentBar(searchInput.value);
            const limit = Math.min(renderedCount, visibleCardsCache.length);
            for (let i = 0; i < limit; i++) {
                const item = visibleCardsCache[i];
                if (item.el && (GLOBAL_LINK_INPUT_TYPES.has(item.inputType) || item.isReligion)) {
                    updatePreview(item);
                }
            }
            if (ideaPlannerOverlay && ideaPlannerOverlay.classList.contains('is-open')) renderIdeaPlanner();
            if (monHubOverlay && monHubOverlay.classList.contains('is-open')) renderMonHub();
            if (typeof onPipSyncHook === 'function') onPipSyncHook();
        }
        const catSubfilterBar = $('catSubfilterBar'),
            noResultTitle = $('noResultTitle'),
            noResultDesc = $('noResultDesc');
        const noResultActions = $('noResultActions');
        const CAT_SUBFILTERS = {
            breakthrough: [{
                id: 'all',
                label: '全部破局'
            }, {
                id: 'magic',
                label: '魔法 / 开关'
            }, {
                id: 'resource',
                label: '资源数值'
            }, {
                id: 'breakthrough',
                label: '领土 / 外交'
            }, {
                id: 'other',
                label: '军事 / 宗教 / 杂项'
            }],
            monarch: [{
                id: 'all',
                label: '全部特质'
            }, {
                id: 'pos',
                label: '正面特质 (35)'
            }, {
                id: 'neg',
                label: '负面特质 (12)'
            }],
            general: [{
                id: 'all',
                label: '全部将领 (22)'
            }, {
                id: 'army',
                label: '陆军将领 (11)'
            }, {
                id: 'navy',
                label: '海军提督 (11)'
            }],
            religion: [{
                id: 'all',
                label: '全部宗教 (28)'
            }, {
                id: '基督教组',
                label: '基督教'
            }, {
                id: '伊斯兰教组',
                label: '伊斯兰'
            }, {
                id: '东方宗教组',
                label: '东方'
            }, {
                id: '达摩宗教组',
                label: '达摩'
            }, {
                id: 'primitive',
                label: '原始 / 拜火 / 犹太'
            }]
        };
        let currentCatSubfilter = 'all';
        let activeMonarchRole = '';
        let kbdFocusIndex = -1;
        let kbdFocusedItem = null;
        let visibleCardsCache = [];
        const cardByKey = new Map();
        const catBadgeMap = new Map();
        filterBtns.forEach((btn) => {
            const f = btn.dataset.filter;
            if (!f || f === 'favorites') return;
            let badge = btn.querySelector('.cat-count-badge');
            if (!badge) {
                badge = document.createElement('span');
                badge.className = 'cat-count-badge';
                btn.appendChild(badge);
            }
            catBadgeMap.set(f, badge);
        });

        function setHighlightedText(node, rawText, re) {
            if (!node) return;
            if (!re) {
                if (node.dataset.hlActive === '1') {
                    node.textContent = rawText;
                    delete node.dataset.hlActive;
                }
                return;
            }
            const parts = rawText.split(re);
            if (parts.length <= 1) {
                if (node.dataset.hlActive === '1') {
                    node.textContent = rawText;
                    delete node.dataset.hlActive;
                }
                return;
            }
            const frag = document.createDocumentFragment();
            for (let p = 0; p < parts.length; p++) {
                if (!parts[p]) continue;
                if (p % 2 === 1) {
                    const m = document.createElement('mark');
                    m.className = 'search-hl';
                    m.textContent = parts[p];
                    frag.appendChild(m);
                } else {
                    frag.appendChild(document.createTextNode(parts[p]));
                }
            }
            node.replaceChildren(frag);
            node.dataset.hlActive = '1';
        }

        function getVisibleCardItems() {
            return visibleCardsCache;
        }

        function clearKbdFocus() {
            if (kbdFocusedItem && kbdFocusedItem.el) {
                kbdFocusedItem.el.classList.remove('is-kbd-focus');
            }
            kbdFocusedItem = null;
            kbdFocusIndex = -1;
        }
        const RENDER_BATCH = 60;
        let renderedCount = 0,
            currentHlRegex = null;
        const gridLoadMoreBar = $('gridLoadMoreBar'),
            gridLoadMoreInfo = $('gridLoadMoreInfo'),
            gridLoadMoreBtn = $('gridLoadMoreBtn'),
            gridLoadAllBtn = $('gridLoadAllBtn');

        function syncLoadMoreBar() {
            if (!gridLoadMoreBar) return;
            const total = visibleCardsCache.length;
            const rem = total - renderedCount;
            gridLoadMoreBar.classList.toggle('is-visible', rem > 0);
            if (rem > 0) {
                const s1 = document.createElement('strong');
                s1.textContent = String(renderedCount);
                const s2 = document.createElement('strong');
                s2.textContent = String(total);
                gridLoadMoreInfo.replaceChildren(document.createTextNode('已流畅渲染 '), s1, document.createTextNode(' / '), s2, document.createTextNode(' 条 · 向下滚动自动续载'));
                if (gridLoadMoreBtn) gridLoadMoreBtn.textContent = rem <= 100 ? `加载剩余 ${rem} 条` : '再加载 100 条';
            }
        }

        function applyHighlightToItem(item) {
            if (!item.el) return;
            if (item.highlightQuery !== currentSearch) {
                item.highlightQuery = currentSearch;
                item.branchRegex=currentHlRegex; setHighlightedText(item.nameEl, item.name, currentHlRegex);
                setEffectRichText(item.effectEl, item.effect, currentHlRegex);
            }
        }

        function appendCardBatch(count = RENDER_BATCH) {
            const total = visibleCardsCache.length;
            if (renderedCount >= total) {
                syncLoadMoreBar();
                return;
            }
            const end = Math.min(total, renderedCount + count);
            const frag = document.createDocumentFragment();
            for (let i = renderedCount; i < end; i++) {
                const item = visibleCardsCache[i];
                const node = ensureCardEl(item);
                node.classList.remove('is-hidden');
                applyHighlightToItem(item);
                frag.appendChild(node);
            }
            grid.appendChild(frag);
            renderedCount = end;
            syncLoadMoreBar();
        }

        function renderVisibleWindow(initialCount = RENDER_BATCH) {
            renderedCount = 0;
            const total = visibleCardsCache.length;
            const end = Math.min(total, initialCount);
            const frag = document.createDocumentFragment();
            for (let i = 0; i < end; i++) {
                const item = visibleCardsCache[i];
                const node = ensureCardEl(item);
                node.classList.remove('is-hidden');
                applyHighlightToItem(item);
                frag.appendChild(node);
            }
            grid.replaceChildren(frag);
            renderedCount = end;
            syncLoadMoreBar();
        }
        if (gridLoadMoreBtn) gridLoadMoreBtn.addEventListener('click', () => appendCardBatch(100));
        if (gridLoadAllBtn) gridLoadAllBtn.addEventListener('click', () => appendCardBatch(visibleCardsCache.length - renderedCount));
        if (gridLoadMoreBar && window.IntersectionObserver) {
            const gridIo = new IntersectionObserver((entries) => {
                if (entries[0] && entries[0].isIntersecting && renderedCount < visibleCardsCache.length) {
                    appendCardBatch(RENDER_BATCH);
                }
            }, {
                rootMargin: '520px 0px'
            });
            gridIo.observe(gridLoadMoreBar);
        }

        function moveKbdFocus(nextIdx, scroll = true) {
            const vis = getVisibleCardItems();
            clearKbdFocus();
            if (!vis.length) return;
            kbdFocusIndex = (nextIdx + vis.length) % vis.length;
            if (kbdFocusIndex >= renderedCount) {
                appendCardBatch(kbdFocusIndex - renderedCount + 20);
            }
            const target = vis[kbdFocusIndex];
            const node = ensureCardEl(target);
            kbdFocusedItem = target;
            node.classList.add('is-kbd-focus');
            if (scroll) node.scrollIntoView({
                block: 'nearest',
                behavior: 'instant'
            });
        }

        function renderCatSubfilterBar() {
            const defs = CAT_SUBFILTERS[currentFilter];
            if (!defs) {
                catSubfilterBar.classList.remove('is-visible');
                catSubfilterBar.replaceChildren();
                return;
            }
            catSubfilterBar.classList.add('is-visible');
            const frag = document.createDocumentFragment();
            defs.forEach((d) => {
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 'subfilter-btn' + (d.id === currentCatSubfilter ? ' active' : '');
                b.dataset.catSub = d.id;
                b.textContent = d.label;
                frag.appendChild(b);
            });
            if (currentFilter === 'monarch') {
                const div = document.createElement('span');
                div.className = 'subfilter-divider';
                frag.appendChild(div);
                [{
                    val: '',
                    label: '全切: 君主'
                }, {
                    val: 'heir',
                    label: '全切: 继承人 heir'
                }, {
                    val: 'consort',
                    label: '全切: 配偶 consort'
                }].forEach((r) => {
                    const rb = document.createElement('button');
                    rb.type = 'button';
                    rb.className = 'role-batch-btn' + (r.val === activeMonarchRole ? ' active' : '');
                    rb.dataset.batchRole = r.val;
                    rb.textContent = r.label;
                    frag.appendChild(rb);
                });
            }
            catSubfilterBar.replaceChildren(frag);
        }
        catSubfilterBar.addEventListener('click', (e) => {
            const subBtn = e.target.closest('[data-cat-sub]');
            if (subBtn) {
                const next = subBtn.dataset.catSub;
                if (next === currentCatSubfilter) return;
                currentCatSubfilter = next;
                catSubfilterBar.querySelectorAll('[data-cat-sub]').forEach((b) => b.classList.toggle('active', b === subBtn));
                updateDisplay();
                return;
            }
            const roleBtn = e.target.closest('[data-batch-role]');
            if (roleBtn) {
                activeMonarchRole = roleBtn.dataset.batchRole;
                catSubfilterBar.querySelectorAll('[data-batch-role]').forEach((b) => b.classList.toggle('active', b === roleBtn));
                for (let i = 0; i < cards.length; i++) {
                    const item = cards[i];
                    if (!item.isCustom && item.category === 'monarch' && !item.inputDisabled) {
                        item.localInputValue = activeMonarchRole;
                        if (item.el && item.input) {
                            item.input.value = activeMonarchRole;
                            updatePreview(item);
                            syncPresetChips(item);
                        }
                    }
                }
                showToast(`全部君主特质已切换为：${activeMonarchRole||'当前君主'}`);
            }
        });

        function matchesSearchTerms(item, terms) {
            for (let t = 0; t < terms.length; t++) {
                const term = terms[t];
                if (!item.searchData.includes(term) && !item.branchSearch?.includes(term) && !isSubsequence(term, item.searchData)) return false;
            }
            return true;
        }

        function matchCatSub(item) {
            if (currentCatSubfilter === 'all') return true;
            if (currentFilter === 'breakthrough') {
                if (currentCatSubfilter === 'other') return !['magic', 'resource', 'breakthrough'].includes(item.subtype);
                return item.subtype === currentCatSubfilter;
            }
            if (currentFilter === 'monarch') {
                return item.polarity === currentCatSubfilter;
            }
            if (currentFilter === 'general') {
                return item.subtype === currentCatSubfilter;
            }
            if (currentFilter === 'religion') {
                if (currentCatSubfilter === 'primitive') {
                    return item.effect.includes('原始') || item.effect.includes('祆教') || item.effect.includes('犹太');
                }
                return item.effect.includes(currentCatSubfilter);
            }
            return true;
        }

        function switchMainFilter(filterName) {
            const targetBtn = filterBtns.find((b) => b.dataset.filter === filterName);
            if (!targetBtn) return;
            filterBtns.forEach((b) => {
                const active = b === targetBtn;
                b.classList.toggle('active', active);
                b.setAttribute('aria-pressed', String(active));
            });
            currentFilter = filterName;
            currentCatSubfilter = 'all';
            updateDisplay();
        }

        function updateDisplay() {
            let visibleCount = 0;
            const terms = currentSearch ? currentSearch.split(/\s+/).filter(Boolean) : [];
            eventSubfilterBar.classList.toggle('is-visible', currentFilter === 'event');
            renderCatSubfilterBar();
            const catCounts = {
                all: 0,
                favorites: 0,
                breakthrough: 0,
                monarch: 0,
                general: 0,
                religion: 0,
                event: 0
            };
            const hlTerms = terms.length > 0 ? Array.from(new Set(terms.filter((t) => t.length > 0))).slice(0, 10) : [];
            const hlRegex = hlTerms.length > 0 ? new RegExp('(' + hlTerms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi') : null;
            currentHlRegex = hlRegex;
            const nextVisible = [];
            for (let i = 0; i < cards.length; i++) {
                const item = cards[i];
                const searchMatch = terms.length === 0 || matchesSearchTerms(item, terms);
                if (searchMatch) {
                    catCounts.all++;
                    if (favSet.has(item.key)) catCounts.favorites++;
                    if (Object.prototype.hasOwnProperty.call(catCounts, item.category)) catCounts[item.category]++;
                }
                let match = searchMatch && (currentFilter === 'all' || (currentFilter === 'favorites' ? favSet.has(item.key) : item.category === currentFilter));
                if (match && currentFilter === 'event' && currentEventSubfilter !== 'all') {
                    const grpSet = EVENT_SUBFILTER_GROUPS[currentEventSubfilter];
                    match = grpSet ? grpSet.has(item.subtype) : item.subtype === currentEventSubfilter;
                }
                if (match && CAT_SUBFILTERS[currentFilter]) {
                    match = matchCatSub(item);
                }
                item.visible = match;
                if (match) {
                    visibleCount++;
                    nextVisible.push(item);
                }
            }
            if (currentSearch) {
                // Preserve user sorting within each match level, prioritising an exact command or event ID.
                const needle=currentSearch.toLowerCase().trim();
                const rank=card=>{
                    const cmd=card.baseCommand.toLowerCase();
                    return cmd===needle||cmd.slice(cmd.lastIndexOf(" ")+1)===needle||card.name.toLowerCase()===needle ? 0 : (cmd.startsWith(needle) ? 1 : (card.searchData.includes(needle) ? 2 : 3));
                };
                nextVisible.sort((x,y)=>rank(x)-rank(y));
            }
            visibleCardsCache = nextVisible;
            renderVisibleWindow(RENDER_BATCH);
            for (let i = 0; i < filterBtns.length; i++) {
                const btn = filterBtns[i];
                const f = btn.dataset.filter;
                if (f === 'favorites') {
                    btn.classList.toggle('is-zero-match', terms.length > 0 && catCounts.favorites === 0);
                    continue;
                }
                const badge = catBadgeMap.get(f);
                const cnt = catCounts[f] || 0;
                if (badge) badge.textContent = String(cnt);
                btn.classList.toggle('is-zero-match', terms.length > 0 && cnt === 0);
            }
            clearKbdFocus();
            noResult.classList.toggle('is-visible', visibleCount === 0);
            noResult.classList.remove('is-smart-active');
            if (visibleCount === 0) {
                noResultTitle.textContent = '未发现匹配指令';
                const actionFrag = document.createDocumentFragment();
                if (terms.length > 0 && currentFilter !== 'all') {
                    const allMatches = catCounts.all;
                    if (allMatches > 0) {
                        noResultDesc.textContent = `当前分类下无结果，但在「全部」分类中找到了 ${allMatches} 条匹配指令。`;
                        const jumpAllBtn = document.createElement('button');
                        jumpAllBtn.type = 'button';
                        jumpAllBtn.className = 'tool-btn is-accent';
                        jumpAllBtn.textContent = `在「全部」中查看 ${allMatches} 条匹配`;
                        jumpAllBtn.addEventListener('click', () => switchMainFilter('all'));
                        actionFrag.appendChild(jumpAllBtn);
                    } else {
                        noResultDesc.textContent = '请尝试精简关键词，或清除搜索条件。';
                    }
                } else if (currentFilter === 'favorites' && favSet.size === 0) {
                    noResultDesc.textContent = '你还没有收藏任何指令，点击卡片右上角星标即可加入收藏。';
                } else {
                    noResultDesc.textContent = '请尝试精简关键词，或切换到「全部」分类。';
                }
                const resetBtn = document.createElement('button');
                resetBtn.type = 'button';
                resetBtn.className = 'tool-btn';
                resetBtn.textContent = '重置搜索与筛选';
                resetBtn.addEventListener('click', () => {
                    clearTimeout(searchTimer);
                    searchInput.value = '';
                    currentSearch = '';
                    clearSearchBtn.classList.remove('is-visible');
                    renderSmartIntentBar('');
                    currentEventSubfilter = 'all';
                    subfilterBtns.forEach((b) => b.classList.toggle('active', b.dataset.subfilter === 'all'));
                    switchMainFilter('all');
                    searchInput.focus();
                });
                actionFrag.appendChild(resetBtn);
                noResultActions.replaceChildren(actionFrag);
            }
            const strong = document.createElement('strong');
            strong.textContent = String(visibleCount);
            resultsCount.replaceChildren(document.createTextNode('当前显示 '), strong, document.createTextNode(` / ${cards.length} 条控制台指令`));
        }
        const sortPills = $('sortPills');
        const sortPillBtns = Array.from(sortPills.querySelectorAll('.sort-pill-btn'));

        function applyCardSort(persist = false) {
            sortPillBtns.forEach((b) => {
                const active = b.dataset.sort === currentSortMode;
                b.classList.toggle('active', active);
                b.setAttribute('aria-pressed', String(active));
            });
            if (persist) saveStorage(STORAGE_KEYS.sortMode, currentSortMode);
            const sorted = [...cards];
            if (currentSortMode === 'smart') {
                sorted.sort((a, b) => {
                    const ua = usageStats[a.key] ? usageStats[a.key].count : 0;
                    const ub = usageStats[b.key] ? usageStats[b.key].count : 0;
                    if (ub !== ua) return ub - ua;
                    const la = usageStats[a.key] ? usageStats[a.key].last : 0;
                    const lb = usageStats[b.key] ? usageStats[b.key].last : 0;
                    if (lb !== la) return lb - la;
                    return a.defaultOrder - b.defaultOrder;
                });
            } else if (currentSortMode === 'fav') {
                sorted.sort((a, b) => {
                    const fa = favSet.has(a.key) ? 1 : 0;
                    const fb = favSet.has(b.key) ? 1 : 0;
                    if (fb !== fa) return fb - fa;
                    return a.defaultOrder - b.defaultOrder;
                });
            } else {
                sorted.sort((a, b) => a.defaultOrder - b.defaultOrder);
            }
            clearKbdFocus();
            const restoreFocus = grid.contains(document.activeElement) ? document.activeElement : null;
            cards = sorted;
            visibleCardsCache = cards.filter((c) => c.visible);
            renderVisibleWindow(Math.max(RENDER_BATCH, Math.min(renderedCount || RENDER_BATCH, 120)));
            if (restoreFocus && restoreFocus.isConnected) restoreFocus.focus({
                preventScroll: true
            });
        }

        function recordCardUsage(cardKey) {
            if (!cardKey) return;
            const prev = usageStats[cardKey] && typeof usageStats[cardKey] === 'object' ? usageStats[cardKey] : {
                count: 0,
                last: 0
            };
            usageStats[cardKey] = {
                count: Math.min(9999, (Number(prev.count) || 0) + 1),
                last: Date.now()
            };
            if (Object.keys(usageStats).length > MAX_USAGE) {
                const oldest = Object.keys(usageStats).reduce((a, b) => usageStats[a].last <= usageStats[b].last ? a : b);
                delete usageStats[oldest];
            }
            saveStorage(STORAGE_KEYS.usage, usageStats);
            const item = cardByKey.get(cardKey);
            if (item && item.usageBadge) {
                item.usageBadge.textContent = `×${usageStats[cardKey].count}`;
                item.usageBadge.title = `你已使用过 ${usageStats[cardKey].count} 次`;
                if (currentSortMode === 'smart') item.usageBadge.classList.add('is-show');
            }
        }
        sortPills.addEventListener('click', (e) => {
            const btn = e.target.closest('.sort-pill-btn');
            if (!btn) return;
            const next = btn.dataset.sort;
            if (next === currentSortMode) return;
            currentSortMode = next;
            applyCardSort(true);
            const labels = {
                default: '默认顺序',
                smart: '常用优先（按使用频次智能学习）',
                fav: '收藏优先'
            };
            showToast(`已切换排序：${labels[next]}`);
        });

        function rebuildGrid() {
            rebuildCommandIndex();
            const prior = new Map(cardByKey);
            cardByKey.clear();
            globalLinkedCards = [];
            cards = [...customItems, ...BUILTIN_DATA].map((trait, index) => {
                const old = prior.get(getCardKey(trait));
                const item = (old && old.source === trait) ? old : createCardMeta(trait);
                item.source = trait;
                if (old && old !== item && old.localInputValue && old.baseCommand === item.baseCommand && old.inputType === item.inputType) {
                    item.localInputValue = old.localInputValue;
                }
                item.defaultOrder = index;
                if (item.el) cardMap.set(item.el, item);
                cardByKey.set(item.key, item);
                if (GLOBAL_LINK_INPUT_TYPES.has(item.inputType) || item.isReligion) globalLinkedCards.push(item);
                return item;
            });
            sortPillBtns.forEach((b) => {
                const active = b.dataset.sort === currentSortMode;
                b.classList.toggle('active', active);
                b.setAttribute('aria-pressed', String(active));
            });
            if (currentSortMode === 'smart') {
                cards.sort((a, b) => {
                    const ua = usageStats[a.key] ? usageStats[a.key].count : 0;
                    const ub = usageStats[b.key] ? usageStats[b.key].count : 0;
                    if (ub !== ua) return ub - ua;
                    const la = usageStats[a.key] ? usageStats[a.key].last : 0;
                    const lb = usageStats[b.key] ? usageStats[b.key].last : 0;
                    if (lb !== la) return lb - la;
                    return a.defaultOrder - b.defaultOrder;
                });
            } else if (currentSortMode === 'fav') {
                cards.sort((a, b) => {
                    const fa = favSet.has(a.key) ? 1 : 0;
                    const fb = favSet.has(b.key) ? 1 : 0;
                    if (fb !== fa) return fb - fa;
                    return a.defaultOrder - b.defaultOrder;
                });
            }
            updateFavBadge();
            updateGlobalFieldStyles();
            updateDisplay();
        }
        const toggleCompactBtn = $('toggleCompactBtn'),
            compactBtnText = $('compactBtnText');
        let isCompactMode = loadStorage(STORAGE_KEYS.compact, false) === true;

        function applyCompactMode(enabled, persist = true) {
            isCompactMode = Boolean(enabled);
            document.body.classList.toggle('is-compact', isCompactMode);
            toggleCompactBtn.classList.toggle('is-accent', isCompactMode);
            toggleCompactBtn.setAttribute('aria-pressed', String(isCompactMode));
            compactBtnText.textContent = isCompactMode ? '卡片视图' : '紧凑列表';
            if (persist) saveStorage(STORAGE_KEYS.compact, isCompactMode);
        }
        toggleCompactBtn.addEventListener('click', () => {
            applyCompactMode(!isCompactMode, true);
            showToast(isCompactMode ? '已切换至紧凑列表模式（适合双屏/窄窗）' : '已切换回完整卡片视图');
        });
        applyCompactMode(isCompactMode, false);
        const recentTargetsBar = $('recentTargetsBar');
        const rawRecent = loadStorage(STORAGE_KEYS.recentTargets, {
            tags: [],
            provs: []
        });
        let recentTargets = {
            tags: Array.isArray(rawRecent && rawRecent.tags) ? rawRecent.tags.slice(0, 6).map(sanitizeTag).filter((x) => x.length >= 2).slice(0, 6) : [],
            provs: Array.isArray(rawRecent && rawRecent.provs) ? rawRecent.provs.slice(0, 6).map(sanitizeProv).filter(Boolean).slice(0, 6) : []
        };

        function renderRecentTargets() {
            const hasAny = recentTargets.tags.length > 0 || recentTargets.provs.length > 0;
            recentTargetsBar.classList.toggle('is-visible', hasAny);
            if (!hasAny) {
                recentTargetsBar.replaceChildren();
                return;
            }
            const makeGrp = (label, list, isProv) => el('div', {
                cls: 'recent-targets-group'
            }, el('span', {
                cls: 'recent-targets-label'
            }, label), list.map((v) => {
                const active = globalLinkEnabled && (isProv ? globalProv === v : globalTag === v);
                const cn = isProv ? (PROV_NAME_MAP[v] || '') : (COUNTRY_TAG_MAP[v] || '');
                return el('button', {
                    type: 'button',
                    cls: 'recent-chip' + (isProv ? ' is-prov' : '') + (active ? ' is-active' : ''),
                    data: isProv ? {
                        quickProv: v
                    } : {
                        quickTag: v
                    }
                }, cn ? `${cn} ` : null, el('code', null, v));
            }));
            const kids = [];
            if (recentTargets.tags.length) kids.push(makeGrp('常用 Tag：', recentTargets.tags, false));
            if (recentTargets.provs.length) kids.push(makeGrp('常用省：', recentTargets.provs, true));
            kids.push(el('button', {
                type: 'button',
                cls: 'tool-btn is-ghost',
                css: 'padding:0.12rem 0.45rem;font-size:11px;margin-left:auto;',
                data: {
                    clearRecent: '1'
                }
            }, '清除记录'));
            recentTargetsBar.replaceChildren(...kids);
        }

        function recordRecentTag(raw) {
            const t = sanitizeTag(raw);
            if (!/^[A-Z0-9_]{2,6}$/.test(t)) return;
            recentTargets.tags = [t, ...recentTargets.tags.filter((x) => x !== t)].slice(0, 6);
            saveStorage(STORAGE_KEYS.recentTargets, recentTargets);
            renderRecentTargets();
        }

        function recordRecentProv(raw) {
            const p = sanitizeProv(raw);
            if (!/^\d+$/.test(p)) return;
            recentTargets.provs = [p, ...recentTargets.provs.filter((x) => x !== p)].slice(0, 6);
            saveStorage(STORAGE_KEYS.recentTargets, recentTargets);
            renderRecentTargets();
        }
        recentTargetsBar.addEventListener('click', (e) => {
            if (e.target.closest('[data-clear-recent]')) {
                recentTargets = {
                    tags: [],
                    provs: []
                };
                saveStorage(STORAGE_KEYS.recentTargets, recentTargets);
                renderRecentTargets();
                return;
            }
            const tBtn = e.target.closest('[data-quick-tag]');
            if (tBtn) {
                const t = tBtn.dataset.quickTag;
                globalTagInput.value = t;
                globalTag = t;
                globalLinkEnabled = true;
                refreshGlobalLinkedPreviews();
                renderRecentTargets();
                showToast(`全局国家已切为 ${formatTargetLabel(t)}`);
                return;
            }
            const pBtn = e.target.closest('[data-quick-prov]');
            if (pBtn) {
                const p = pBtn.dataset.quickProv;
                globalProvInput.value = p;
                globalProv = p;
                globalLinkEnabled = true;
                refreshGlobalLinkedPreviews();
                renderRecentTargets();
                showToast(`全局省份已切为 ${formatTargetLabel(p,true)}`);
            }
        });
        const globalTagDropdown = $('globalTagDropdown'),
            globalProvDropdown = $('globalProvDropdown');
        let tagAcItems = [],
            tagAcIdx = -1;
        let provAcItems = [],
            provAcIdx = -1;

        function syncNavAcState() {
            const nav = document.querySelector('.top-nav');
            if (nav) nav.classList.toggle('has-ac-open', globalTagDropdown.classList.contains('is-open') || globalProvDropdown.classList.contains('is-open'));
        }

        function closeGlobalDropdowns() {
            globalTagDropdown.classList.remove('is-open');
            globalProvDropdown.classList.remove('is-open');
            tagAcIdx = -1;
            provAcIdx = -1;
            syncNavAcState();
        }

        function renderAcList(dropdown, items, isProv) {
            dropdown.replaceChildren(...items.map((x, i) => el('button', {
                type: 'button',
                cls: 'ac-item' + (i === 0 ? ' is-active' : ''),
                data: isProv ? {
                    acProv: x.id
                } : {
                    acTag: x.tag
                }
            }, el('span', {
                cls: isProv ? 'ac-code is-prov' : 'ac-code'
            }, isProv ? x.id : x.tag), el('div', {
                cls: 'ac-main'
            }, el('div', {
                cls: 'ac-cn'
            }, isProv ? `${x.cn} (${x.en})` : x.cn), el('div', {
                cls: 'ac-sub'
            }, isProv ? x.note : `${x.en} · ${x.region}`)))));
            dropdown.classList.add('is-open');
            syncNavAcState();
        }

        function renderTagAutocomplete(rawQuery) {
            const q = (rawQuery || '').trim().toLowerCase();
            if (!q) {
                globalTagDropdown.classList.remove('is-open');
                tagAcItems = [];
                tagAcIdx = -1;
                syncNavAcState();
                return;
            }
            const scored = [];
            for (let i = 0; i < COUNTRY_TAGS.length; i++) {
                const s = scoreTagMatch(COUNTRY_TAGS[i], q);
                if (s >= 0) scored.push([s, COUNTRY_TAGS[i].isHot ? 0 : 1, i, COUNTRY_TAGS[i]]);
            }
            scored.sort((a, b) => (a[0] - b[0]) || (a[1] - b[1]) || (a[2] - b[2]));
            tagAcItems = scored.slice(0, 8).map((x) => x[3]);
            if (!tagAcItems.length) {
                globalTagDropdown.classList.remove('is-open');
                tagAcIdx = -1;
                syncNavAcState();
                return;
            }
            tagAcIdx = 0;
            renderAcList(globalTagDropdown, tagAcItems, false);
        }

        function renderProvAutocomplete(rawQuery) {
            const q = (rawQuery || '').trim().toLowerCase();
            if (!q) {
                globalProvDropdown.classList.remove('is-open');
                provAcItems = [];
                provAcIdx = -1;
                syncNavAcState();
                return;
            }
            const scored = [];
            for (let i = 0; i < HOT_PROVINCES.length; i++) {
                const s = scoreProvMatch(HOT_PROVINCES[i], q);
                if (s >= 0) scored.push([s, i, HOT_PROVINCES[i]]);
            }
            scored.sort((a, b) => (a[0] - b[0]) || (a[1] - b[1]));
            provAcItems = scored.slice(0, 8).map((x) => x[2]);
            if (!provAcItems.length) {
                globalProvDropdown.classList.remove('is-open');
                provAcIdx = -1;
                syncNavAcState();
                return;
            }
            provAcIdx = 0;
            renderAcList(globalProvDropdown, provAcItems, true);
        }

        function highlightAc(dropdown, idx) {
            const items = dropdown.querySelectorAll('.ac-item');
            items.forEach((el, i) => el.classList.toggle('is-active', i === idx));
            if (items[idx]) items[idx].scrollIntoView({
                block: 'nearest'
            });
        }

        function selectGlobalTagQuick(tagCode) {
            const clean = sanitizeTag(tagCode);
            globalTagInput.value = clean;
            globalTag = clean;
            globalLinkEnabled = true;
            closeGlobalDropdowns();
            if (clean.length >= 2) recordRecentTag(clean);
            refreshGlobalLinkedPreviews();
            renderRecentTargets();
            const cn = COUNTRY_TAG_MAP[clean] || '';
            if (clean) showToast(cn ? `全局国家已设为 ${cn} (${clean})` : `全局国家代码已设为 ${clean}`);
        }

        function selectGlobalProvQuick(provId) {
            const clean = sanitizeProv(provId);
            globalProvInput.value = clean;
            globalProv = clean;
            globalLinkEnabled = true;
            closeGlobalDropdowns();
            if (clean) recordRecentProv(clean);
            refreshGlobalLinkedPreviews();
            renderRecentTargets();
            const cn = PROV_NAME_MAP[clean] || '';
            if (clean) showToast(cn ? `全局省份已设为 ${cn} (${clean})` : `全局省份 ID 已设为 ${clean}`);
        }

        function bindGlobalAc(cfg) {
            const {
                input,
                drop,
                attr,
                validRe,
                blurRe,
                render,
                select,
                getItems,
                getIdx,
                setIdx,
                getVal,
                setVal,
                clearItems,
                record,
                sanitize,
                minLen = 1,
                pickKey
            } = cfg;
            on(input, 'input', () => {
                const raw = input.value.trim();
                if (!raw) {
                    setVal('');
                    closeGlobalDropdowns();
                    refreshGlobalLinkedPreviews();
                    renderRecentTargets();
                    return;
                }
                const value = validRe.test(raw) && blurRe.test(raw) ? (pickKey === 'tag' ? raw.toUpperCase() : raw) : '';
                if (value !== getVal()) {
                    setVal(value);
                    refreshGlobalLinkedPreviews();
                    renderRecentTargets();
                } else updateGlobalFieldStyles();
                render(raw);
            });
            on(input, 'focus', () => {
                input.select();
                if (input.value.trim()) render(input.value);
            });
            on(input, 'keydown', (e) => {
                const items = getItems();
                if (drop.classList.contains('is-open') && items.length > 0) {
                    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                        e.preventDefault();
                        const n = (getIdx() + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length;
                        setIdx(n);
                        highlightAc(drop, n);
                        return;
                    }
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        const pick = items[getIdx() >= 0 ? getIdx() : 0];
                        if (pick) select(pick[pickKey]);
                        input.blur();
                        return;
                    }
                    if (e.key === 'Escape') {
                        e.preventDefault();
                        closeGlobalDropdowns();
                        return;
                    }
                }
                if (e.key === 'Enter') {
                    const clean = sanitize(input.value);
                    if (blurRe.test(input.value.trim()) && clean.length >= minLen) {
                        select(clean);
                        input.blur();
                    }
                }
            });
            on(drop, 'mousedown', (e) => {
                const btn = e.target.closest(`[${attr}]`);
                if (!btn) return;
                e.preventDefault();
                select(btn.getAttribute(attr));
                input.blur();
            });
            on(input, 'blur', () => setTimeout(() => {
                if (document.activeElement === input) return;
                drop.classList.remove('is-open');
                syncNavAcState();
                const raw = input.value.trim();
                if (!raw) {
                    clearItems();
                    return;
                }
                if (blurRe.test(raw)) {
                    const v = pickKey === 'tag' ? raw.toUpperCase() : raw;
                    input.value = v;
                    setVal(v);
                    record(v);
                    refreshGlobalLinkedPreviews();
                } else {
                    input.value = getVal();
                    updateGlobalFieldStyles();
                }
            }, 120));
        }
        bindGlobalAc({
            input: globalTagInput,
            drop: globalTagDropdown,
            attr: 'data-ac-tag',
            validRe: /^[a-zA-Z0-9_]{1,6}$/,
            blurRe: /^[a-zA-Z0-9_]{2,6}$/,
            render: renderTagAutocomplete,
            select: selectGlobalTagQuick,
            getItems: () => tagAcItems,
            getIdx: () => tagAcIdx,
            setIdx: (n) => {
                tagAcIdx = n;
            },
            getVal: () => globalTag,
            setVal: (v) => {
                globalTag = v;
            },
            clearItems: () => {
                tagAcItems = [];
            },
            record: recordRecentTag,
            sanitize: sanitizeTag,
            minLen: 2,
            pickKey: 'tag'
        });
        bindGlobalAc({
            input: globalProvInput,
            drop: globalProvDropdown,
            attr: 'data-ac-prov',
            validRe: /^\d{1,6}$/,
            blurRe: /^\d{1,6}$/,
            render: renderProvAutocomplete,
            select: selectGlobalProvQuick,
            getItems: () => provAcItems,
            getIdx: () => provAcIdx,
            setIdx: (n) => {
                provAcIdx = n;
            },
            getVal: () => globalProv,
            setVal: (v) => {
                globalProv = v;
            },
            clearItems: () => {
                provAcItems = [];
            },
            record: recordRecentProv,
            sanitize: sanitizeProv,
            minLen: 1,
            pickKey: 'id'
        });
        document.addEventListener('click', (e) => {
            if (!globalTagWrap.contains(e.target) && !globalProvWrap.contains(e.target)) closeGlobalDropdowns();
        });

        function openDrawerWithMode(mode, triggerEl) {
            currentDrawerMode = mode;
            tagSearchInput.value = '';
            renderDrawerList('', true);
            openModal('tagDrawerOverlay', triggerEl);
            safeFocus(tagSearchInput);
        }
        $('lookupTagBtn').addEventListener('click', (e) => openDrawerWithMode('country', e.currentTarget));
        $('lookupProvBtn').addEventListener('click', (e) => openDrawerWithMode('province', e.currentTarget));
        toggleGlobalLinkBtn.addEventListener('click', () => {
            globalLinkEnabled = !globalLinkEnabled;
            refreshGlobalLinkedPreviews();
            renderRecentTargets();
            showToast(globalLinkEnabled ? '已开启全局目标联动' : '已暂停全局联动（所有卡片默认仅作用本国）');
        });
        clearGlobalBtn.addEventListener('click', () => {
            const prevTag = globalTag;
            const prevProv = globalProv;
            const prevTagVal = globalTagInput.value;
            const prevProvVal = globalProvInput.value;
            if (!prevTag && !prevProv && !prevTagVal && !prevProvVal) {
                showToast('全局目标参数已为空');
                return;
            }
            globalTagInput.value = '';
            globalProvInput.value = '';
            globalTag = '';
            globalProv = '';
            contextBarHiddenForKey = '';
            refreshGlobalLinkedPreviews();
            renderRecentTargets();
            showToast('已清空全局目标参数', false, () => {
                globalTag = prevTag;
                globalProv = prevProv;
                globalTagInput.value = prevTagVal;
                globalProvInput.value = prevProvVal;
                refreshGlobalLinkedPreviews();
                renderRecentTargets();
                showToast('已恢复全局目标参数');
            });
        });
        let searchTimer = 0;

        function commitSearch() {
            clearTimeout(searchTimer);
            searchTimer = 0;
            const raw = searchInput.value;
            currentSearch = raw.trim().toLowerCase();
            updateDisplay();
            renderSmartIntentBar(raw);
            if (currentSearch && getVisibleCardItems().length) moveKbdFocus(0, false);
        }

        function queueSearch(e) {
            clearTimeout(searchTimer);
            clearSearchBtn.classList.toggle('is-visible', !!searchInput.value);
            if (!e.isComposing) searchTimer = setTimeout(commitSearch, 45);
        }
        searchInput.addEventListener('input', queueSearch);
        searchInput.addEventListener('compositionend', queueSearch);
        searchInput.addEventListener('keydown', (e) => {
            if (['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key) && currentSearch !== searchInput.value.trim().toLowerCase()) commitSearch();
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                moveKbdFocus(kbdFocusIndex < 0 ? 0 : kbdFocusIndex + 1);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                moveKbdFocus(kbdFocusIndex <= 0 ? getVisibleCardItems().length - 1 : kbdFocusIndex - 1);
            } else if (e.key === 'Enter') {
                const vis = getVisibleCardItems();
                if (primarySmartAction && (e.shiftKey || vis.length === 0)) {
                    e.preventDefault();
                    primarySmartAction();
                    return;
                }
                if (!vis.length) return;
                e.preventDefault();
                const target = vis[kbdFocusIndex >= 0 && kbdFocusIndex < vis.length ? kbdFocusIndex : 0];
                if (kbdFocusIndex < 0) moveKbdFocus(0, false);
                triggerCardCopy(target);
            } else if (e.key === 'Escape') {
                e.preventDefault();
                if (searchInput.value) {
                    clearSearchBtn.click();
                } else if (currentFilter !== 'all') {
                    switchMainFilter('all');
                } else {
                    clearKbdFocus();
                    searchInput.blur();
                }
            }
        });
        clearSearchBtn.addEventListener('click', () => {
            clearTimeout(searchTimer);
            searchInput.value = '';
            currentSearch = '';
            clearSearchBtn.classList.remove('is-visible');
            renderSmartIntentBar('');
            updateDisplay();
            searchInput.focus();
        });
        filterContainer.addEventListener('click', (e) => {
            const btn = e.target.closest('.segment-btn');
            if (!btn) return;
            const next = btn.dataset.filter;
            if (next === currentFilter) return;
            switchMainFilter(next);
        });
        grid.addEventListener('input', (e) => {
            if (!e.target.classList.contains('target-id-input')) return;
            const item = cardMap.get(e.target.closest('.trait-card'));
            if (!item) return;
            updatePreview(item);
            syncPresetChips(item);
        });
        grid.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter' || !e.target.classList.contains('target-id-input')) return;
            e.preventDefault();
            const cardEl = e.target.closest('.trait-card');
            const item = cardEl ? cardMap.get(cardEl) : null;
            if (item && typeof tryResolveCardInput === 'function') tryResolveCardInput(item);
            const btn = cardEl ? cardEl.querySelector('.copy-btn') : null;
            if (btn) btn.click();
        });
        grid.addEventListener('click', (e) => {
            const cardEl = e.target.closest('.trait-card');
            if (!cardEl) return;
            const item = cardMap.get(cardEl);
            if (!item) return;
            const morePresetsBtn = e.target.closest('[data-toggle-presets]');
            if (morePresetsBtn) {
                const expanded = morePresetsBtn.getAttribute('aria-expanded') === 'true';
                const next = !expanded;
                morePresetsBtn.setAttribute('aria-expanded', String(next));
                morePresetsBtn.textContent = next ? '收起' : `展开全部 (${morePresetsBtn.dataset.total})`;
                item.presetChips.forEach((c) => {
                    if (c.dataset.extraChip === '1') c.classList.toggle('is-extra-hidden', !next);
                });
                return;
            }
            const chip = e.target.closest('.preset-chip');
            if (chip) {
                const rawVal = chip.dataset.val || '';
                item.localOnly = !rawVal && (item.inputType === 'optional_tag' || item.isReligion);
                const curParts = sanitizeArg(item.input.value).split(' ').filter(Boolean);
                if (item.inputType === 'prov_pair') {
                    const prov = (/^\d+$/.test(curParts[0] || '') ? curParts[0] : '') || (globalLinkEnabled ? globalProv : '');
                    if (!prov) {
                        item.input.focus();
                        showToast('请先输入省份 ID（或在顶部设置全局省份 ID）', true);
                        return;
                    }
                    item.input.value = `${prov} ${rawVal}`;
                } else if (item.inputType === 'embrace_pair') {
                    const prov = (/^\d+$/.test(curParts[0] || '') ? curParts[0] : '') || (globalLinkEnabled ? globalProv : '');
                    if (!prov) {
                        item.input.focus();
                        showToast('请先输入省份 ID（或在顶部设置全局省份 ID）', true);
                        return;
                    }
                    item.input.value = rawVal ? `${prov} ${rawVal}` : prov;
                } else if (item.inputType === 'estate_pair') {
                    const curNum = (curParts[1] && /^-?\d+(\.\d+)?$/.test(curParts[1])) ? curParts[1] : '50';
                    item.input.value = `${rawVal} ${curNum}`;
                } else if (item.inputType === 'cot_pair') {
                    const prov = (/^\d+$/.test(curParts[1] || '') ? curParts[1] : '') || (globalLinkEnabled ? globalProv : '');
                    if (!prov) {
                        item.input.value = `${rawVal} `;
                        item.input.focus();
                        showToast('已选等级，请在末尾补上省份 ID（或在顶部设全局省份）', true);
                        updatePreview(item);
                        return;
                    }
                    item.input.value = `${rawVal} ${prov}`;
                } else if (item.inputType === 'cb_pair') {
                    const tag = (/^[a-zA-Z0-9_]{2,6}$/.test(curParts[1] || '') ? curParts[1].toUpperCase() : '') || (globalLinkEnabled ? globalTag : '');
                    if (!tag) {
                        item.input.value = `${rawVal} `;
                        item.input.focus();
                        showToast('已选宣战理由，请补上目标国家 Tag（或设全局 Tag）', true);
                        updatePreview(item);
                        return;
                    }
                    item.input.value = `${rawVal} ${tag}`;
                } else if (item.inputType === 'num_opt_tag') {
                    const tag = (/^[a-zA-Z0-9_]{2,6}$/.test(curParts[1] || '') ? curParts[1].toUpperCase() : '') || (globalLinkEnabled ? globalTag : '');
                    item.input.value = tag ? `${rawVal} ${tag}` : rawVal;
                } else {
                    item.input.value = rawVal;
                }
                updatePreview(item);
                syncPresetChips(item);
                if (autoCopyOnChip && !/\s$/.test(item.input.value)) {
                    triggerCardCopy(item);
                }
                return;
            }
            if (e.target.closest('.input-clear-btn')) {
                item.localOnly = false;
                item.input.value = '';
                updatePreview(item);
                syncPresetChips(item);
                item.input.focus();
                return;
            }
            if (e.target.closest('.queue-add-btn')) {
                enqueueCard(item);
                return;
            }
            const termBox = e.target.closest('.terminal-box');
            if (termBox) {
                const sel = window.getSelection ? window.getSelection().toString() : '';
                if (!sel) triggerCardCopy(item);
                return;
            }
            const favBtn = e.target.closest('.fav-btn');
            if (favBtn) {
                const nowFav = !favSet.has(item.key);
                if (nowFav && favSet.size >= MAX_FAV_ITEMS) {
                    showToast('收藏条数已达上限', true);
                    return;
                }
                if (nowFav) favSet.add(item.key);
                else favSet.delete(item.key);
                favBtn.classList.toggle('is-fav', nowFav);
                favBtn.title = nowFav ? '取消收藏' : '加入收藏';
                favBtn.setAttribute('aria-label', nowFav ? `取消收藏 ${item.name}` : `收藏 ${item.name}`);
                favBtn.setAttribute('aria-pressed', String(nowFav));
                setIcon(favBtn.querySelector('.ico'), nowFav ? '#i-star' : '#i-star-line');
                saveStorage(STORAGE_KEYS.favs, Array.from(favSet));
                updateFavBadge();
                if (currentSortMode === 'fav') applyCardSort();
                if (currentFilter === 'favorites') updateDisplay();
                return;
            }
            const delBtn = e.target.closest('.del-custom-btn');
            if (delBtn && item.isCustom) {
                const removedItem = customItems.find((x) => x.id === item.key);
                const wasFav = favSet.has(item.key);
                customItems = customItems.filter((x) => x.id !== item.key);
                favSet.delete(item.key);
                saveStorage(STORAGE_KEYS.custom, customItems);
                saveStorage(STORAGE_KEYS.favs, Array.from(favSet));
                rebuildGrid();
                showToast(`已删除自定义指令「${item.name}」`, false, removedItem ? () => {
                    customItems.unshift(removedItem);
                    if (wasFav) favSet.add(removedItem.id);
                    saveStorage(STORAGE_KEYS.custom, customItems);
                    saveStorage(STORAGE_KEYS.favs, Array.from(favSet));
                    rebuildGrid();
                    showToast(`已恢复自定义指令「${removedItem.name}」`);
                } : null);
                return;
            }
            if (e.target.closest('.copy-btn')) {
                if (e.shiftKey) {
                    enqueueCard(item);
                } else {
                    triggerCardCopy(item);
                }
            }
        });

        function syncToggleBadges(head) {
            const isOn = activeToggleCmds.has(head);
            for (let i = 0; i < cards.length; i++) {
                if (cards[i].toggleBadge && cards[i].cmdHead === head) {
                    cards[i].toggleBadge.classList.toggle('is-on', isOn);
                    cards[i].toggleBadge.textContent = isOn ? '开关·已切' : '开关';
                }
            }
        }

        function getValidatedCard(item) {
            if (item.el) updatePreview(item);
            const {
                val
            } = getEffectiveArg(item);
            const errMsg = validateCardArg(item, val);
            if (errMsg) {
                if (item.input) {
                    item.input.classList.remove('is-invalid');
                    void item.input.offsetWidth;
                    item.input.classList.add('is-invalid');
                    item.input.focus();
                }
                showToast(errMsg, true);
                return null;
            }
            return {
                val,
                cmd: item.preview ? item.preview.textContent.trim() : getCommandText(item)
            };
        }

        function enqueueCard(item) {
            const result = getValidatedCard(item);
            if (result) addToExecQueue(result.cmd, item.name, formatItemNote(item, result.val));
        }

        function triggerCardCopy(item) {
            const result = getValidatedCard(item);
            if (!result) return false;
            const {
                val
            } = result;
            if (val) {
                if (item.inputType === 'tag' || item.inputType === 'optional_tag') {
                    recordRecentTag(val.split(' ')[0]);
                } else if (['province', 'optional_prov', 'colonize_target', 'prov_pair', 'embrace_pair'].includes(item.inputType)) {
                    const pToken = val.split(' ')[0];
                    if (/^\d+$/.test(pToken)) recordRecentProv(pToken);
                } else if (item.inputType === 'cot_pair') {
                    const pToken = val.split(' ')[1];
                    if (/^\d+$/.test(pToken || '')) recordRecentProv(pToken);
                } else if (item.isReligion) {
                    if (/^\d+$/.test(val)) recordRecentProv(val);
                    else recordRecentTag(val);
                }
            }
            if (item.termBox) {
                item.termBox.classList.add('is-flash');
                setTimeout(() => item.termBox && item.termBox.classList.remove('is-flash'), 320);
            }
            handleCopyButton(result.cmd, item.copyBtn, formatItemNote(item, val), {
                cardKey: item.key
            });
            return true;
        }
        const rawSavedQueue = loadStorage(STORAGE_KEYS.queue, []);
        let execQueue = Array.isArray(rawSavedQueue) ? rawSavedQueue.slice(0, MAX_COMBO_STEPS).filter(x => isRecord(x) && validCmd(x.cmd)).map(x => ({
            cmd: sanitizeArg(x.cmd),
            name: sanitizeArg(x.name || x.cmd).slice(0, 60),
            note: sanitizeArg(x.note).slice(0, 160),
            done: x.done === true
        })) : [];
        let execQueueCursor = 0;
        const queueDock = $('queueDock'),
            queueDockTitle = $('queueDockTitle'),
            queueDockCmd = $('queueDockCmd');
        const queueNextBtnText = $('queueNextBtnText'),
            queueListEl = $('queueList');

        function persistExecQueue() {
            saveStorage(STORAGE_KEYS.queue, execQueue);
        }

        function renderExecQueue(persist = true) {
            if (persist) persistExecQueue();
            if (execQueue.length === 0) {
                execQueueCursor = 0;
                queueListEl.replaceChildren();
                queueDock.classList.remove('is-open', 'is-expanded');
                if (typeof onPipSyncHook === 'function') onPipSyncHook();
                return;
            }
            const cdEl = $('comboDock'),
                rdEl = $('riseDock');
            if (cdEl) cdEl.classList.remove('is-open');
            if (rdEl) rdEl.classList.remove('is-open');
            queueDock.classList.add('is-open');
            const doneCount = execQueue.filter((x) => x.done).length;
            queueDockTitle.textContent = `临时待执行队列 · ${doneCount}/${execQueue.length} (Alt+Q)`;
            let targetIdx = execQueue.findIndex((x, i) => i >= execQueueCursor && !x.done);
            if (targetIdx < 0) targetIdx = execQueue.findIndex((x) => !x.done);
            if (targetIdx < 0) {
                queueDockCmd.textContent = '✓ 队列指令已全部复制完成';
                queueNextBtnText.textContent = '重来';
            } else {
                execQueueCursor = targetIdx;
                queueDockCmd.textContent = `${targetIdx+1}. ${execQueue[targetIdx].cmd}`;
                queueNextBtnText.textContent = `复制 #${targetIdx+1}`;
            }
            queueListEl.replaceChildren(...execQueue.map((step, idx) => {
                const rowEl = el('div', {
                    cls: 'queue-item' + (idx === execQueueCursor && !step.done ? ' is-cur' : '') + (step.done ? ' is-done' : ''),
                    data: {
                        qIdx: String(idx)
                    }
                }, el('span', {
                    cls: 'queue-drag-handle',
                    title: '拖拽调整顺序',
                    'aria-hidden': 'true'
                }, '⠿'), el('div', {
                    cls: 'queue-item-body'
                }, el('code', {
                    title: '双击可原地编辑指令'
                }, `${idx+1}. ${step.cmd}`), el('div', {
                    cls: 'queue-item-sub'
                }, buildRichEffectFrag(step.note || step.name, null))), el('div', {
                    cls: 'queue-item-controls'
                }, el('button', {
                    type: 'button',
                    cls: 'queue-ctrl-btn',
                    title: '编辑此条指令',
                    'aria-label': `编辑第 ${idx+1} 条`,
                    data: {
                        qEdit: String(idx)
                    }
                }, '✎'), el('button', {
                    type: 'button',
                    cls: 'queue-ctrl-btn',
                    title: '上移一步',
                    disabled: idx === 0,
                    data: {
                        qUp: String(idx)
                    }
                }, '↑'), el('button', {
                    type: 'button',
                    cls: 'queue-ctrl-btn',
                    title: '下移一步',
                    disabled: idx === execQueue.length - 1,
                    data: {
                        qDown: String(idx)
                    }
                }, '↓'), el('button', {
                    type: 'button',
                    cls: 'queue-ctrl-btn is-rm',
                    'aria-label': `移除第 ${idx+1} 条`,
                    data: {
                        qRemove: String(idx)
                    }
                }, '✕')));
                rowEl.draggable = true;
                return rowEl;
            }));
            if (typeof onPipSyncHook === 'function') onPipSyncHook();
        }

        function startQueueInlineEdit(idx) {
            const step = execQueue[idx];
            const row = queueListEl.querySelector(`.queue-item[data-q-idx="${idx}"]`);
            if (!step || !row) return;
            const body = row.querySelector('.queue-item-body');
            if (!body || body.querySelector('.queue-inline-input')) return;
            row.draggable = false;
            const inp = document.createElement('input');
            inp.type = 'text';
            inp.className = 'queue-inline-input';
            inp.maxLength = MAX_CMD;
            inp.value = step.cmd;
            inp.setAttribute('aria-label', `编辑第 ${idx+1} 条指令`);
            let committed = false;
            const finish = (save) => {
                if (committed) return;
                committed = true;
                if (save) {
                    const nextCmd = sanitizeArg(inp.value);
                    if (validCmd(nextCmd) && nextCmd !== step.cmd) {
                        step.cmd = nextCmd;
                        step.done = false;
                        step.name = nextCmd.slice(0, 60);
                        execQueueCursor = idx;
                        step.note = resolveCommandNote(nextCmd) || '';
                        showToast(`已更新队列 #${idx+1}：${nextCmd}`);
                    }
                }
                renderExecQueue();
            };
            inp.addEventListener('keydown', (ev) => {
                ev.stopPropagation();
                if (ev.key === 'Enter') {
                    ev.preventDefault();
                    finish(true);
                } else if (ev.key === 'Escape') {
                    ev.preventDefault();
                    finish(false);
                }
            });
            inp.addEventListener('blur', () => finish(true));
            inp.addEventListener('click', (ev) => ev.stopPropagation());
            body.replaceChildren(inp);
            inp.focus();
            inp.select();
        }

        function addToExecQueue(cmd, name, note) {
            const clean = sanitizeArg(cmd);
            if (!validCmd(clean)) {
                showToast('指令为空或长度超过 256 个字符', true);
                return;
            }
            if (execQueue.length >= MAX_COMBO_STEPS) {
                showToast(`临时队列已达上限 (${MAX_COMBO_STEPS} 条)`, true);
                return;
            }
            execQueue.push({
                cmd: clean,
                name: sanitizeArg(name || clean).slice(0, 60),
                note: sanitizeArg(note || '').slice(0, 140),
                done: false
            });
            renderExecQueue();
            pulseElement(queueDock);
            showToast(`已加入临时队列 (${execQueue.length})：${clean}`);
        }

        function acceptBatch(n) {
            if (queueCopyBusy) {
                showToast('请等待当前指令复制完成', true);
                return false;
            }
            const warnings = [];
            if (n > MAX_COMBO_STEPS) warnings.push('共 ' + n + ' 条，临时队列只能放入前 ' + MAX_COMBO_STEPS + ' 条。');
            if (execQueue.length) warnings.push('将替换当前队列的 ' + execQueue.length + ' 条指令。');
            return !warnings.length || window.confirm(warnings.join('') + '确定继续吗？');
        }
        let queueCopyBusy = false;
        async function copyExecQueueAt(idx, restart = false) {
            const step = execQueue[idx];
            if (!step || queueCopyBusy) return;
            queueCopyBusy = true;
            const cmd = step.cmd,
                note = step.note;
            try {
                await copyText(cmd);
                pushHistory(cmd, note || resolveCommandNote(cmd));
                const now = execQueue.indexOf(step);
                if (now < 0 || step.cmd !== cmd) return;
                if (restart) execQueue.forEach(x => {
                    x.done = false;
                });
                step.done = true;
                execQueueCursor = now + 1;
                const doneCount = execQueue.filter(x => x.done).length;
                showToast('队列已复制 (' + doneCount + '/' + execQueue.length + ')：' + cmd);
                renderExecQueue();
            } catch (_) {
                showToast('复制失败，请检查剪贴板权限', true);
            } finally {
                queueCopyBusy = false;
            }
        }
        async function triggerExecQueueNext() {
            if (!execQueue.length || queueCopyBusy) return;
            let idx = execQueue.findIndex((x, i) => i >= execQueueCursor && !x.done);
            if (idx < 0) idx = execQueue.findIndex(x => !x.done);
            await copyExecQueueAt(Math.max(0, idx), idx < 0);
        }
        $('queueCopyNextBtn').addEventListener('click', triggerExecQueueNext);
        $('queueToggleListBtn').addEventListener('click', () => queueDock.classList.toggle('is-expanded'));
        $('queueCopyAllBtn').addEventListener('click', async () => {
            if (!execQueue.length) return;
            const lines = execQueue.map((s) => `${s.cmd}  # ${s.note||s.name}`);
            try {
                await copyText(lines.join('\n'));
                showToast(`已复制队列清单（共 ${execQueue.length} 条）`);
            } catch (_) {
                showToast('复制失败', true);
            }
        });
        $('queueCopyPureBtn').addEventListener('click', async () => {
            if (!execQueue.length) return;
            const lines = execQueue.map((s) => s.cmd);
            try {
                await copyText(lines.join('\n'));
                showToast(`已复制 ${execQueue.length} 条纯指令（不含注释）`);
            } catch (_) {
                showToast('复制失败', true);
            }
        });
        $('queueClearBtn').addEventListener('click', () => {
            if (!execQueue.length) return;
            const snapshot = execQueue.map((x) => ({
                ...x
            }));
            const prevCursor = execQueueCursor;
            execQueue = [];
            execQueueCursor = 0;
            renderExecQueue();
            showToast(`已清空临时队列（${snapshot.length} 条）`, false, () => {
                execQueue = snapshot;
                execQueueCursor = prevCursor;
                renderExecQueue();
                showToast('已恢复临时队列');
            });
        });
        let dragQueueIdx = -1;
        queueListEl.addEventListener('dragstart', (e) => {
            if (e.target.closest('input, button')) {
                e.preventDefault();
                return;
            }
            const row = e.target.closest('.queue-item[data-q-idx]');
            if (!row || !row.draggable) return;
            dragQueueIdx = Number(row.dataset.qIdx);
            row.classList.add('is-dragging');
            if (e.dataTransfer) {
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', String(dragQueueIdx));
            }
        });
        queueListEl.addEventListener('dragover', (e) => {
            if (dragQueueIdx < 0) return;
            const row = e.target.closest('.queue-item[data-q-idx]');
            if (!row) return;
            e.preventDefault();
            queueListEl.querySelectorAll('.queue-item.is-drag-over').forEach((n) => {
                if (n !== row) n.classList.remove('is-drag-over');
            });
            row.classList.add('is-drag-over');
        });
        queueListEl.addEventListener('dragleave', (e) => {
            const row = e.target.closest('.queue-item[data-q-idx]');
            if (row) row.classList.remove('is-drag-over');
        });
        queueListEl.addEventListener('drop', (e) => {
            if (dragQueueIdx < 0) return;
            const row = e.target.closest('.queue-item[data-q-idx]');
            queueListEl.querySelectorAll('.queue-item.is-drag-over, .queue-item.is-dragging').forEach((n) => n.classList.remove('is-drag-over', 'is-dragging'));
            if (!row) {
                dragQueueIdx = -1;
                return;
            }
            e.preventDefault();
            const targetIdx = Number(row.dataset.qIdx);
            if (dragQueueIdx < execQueue.length && targetIdx !== dragQueueIdx && targetIdx >= 0 && targetIdx < execQueue.length) {
                const [moved] = execQueue.splice(dragQueueIdx, 1);
                execQueue.splice(targetIdx, 0, moved);
                execQueueCursor = 0;
                renderExecQueue();
                showToast(`已调整顺序至第 ${targetIdx+1} 步`);
            }
            dragQueueIdx = -1;
        });
        queueListEl.addEventListener('dragend', () => {
            dragQueueIdx = -1;
            queueListEl.querySelectorAll('.queue-item.is-drag-over, .queue-item.is-dragging').forEach((n) => n.classList.remove('is-drag-over', 'is-dragging'));
        });
        queueListEl.addEventListener('dblclick', (e) => {
            const row = e.target.closest('.queue-item[data-q-idx]');
            if (row && !e.target.closest('button')) {
                e.stopPropagation();
                startQueueInlineEdit(Number(row.dataset.qIdx));
            }
        });
        queueListEl.addEventListener('click', (e) => {
            if (e.target.closest('.queue-inline-input')) return;
            const ed = e.target.closest('[data-q-edit]');
            if (ed) {
                startQueueInlineEdit(Number(ed.dataset.qEdit));
                return;
            }
            const up = e.target.closest('[data-q-up]');
            if (up) {
                const idx = Number(up.dataset.qUp);
                if (idx > 0) {
                    [execQueue[idx - 1], execQueue[idx]] = [execQueue[idx], execQueue[idx - 1]];
                    execQueueCursor = 0;
                    renderExecQueue();
                }
                return;
            }
            const dn = e.target.closest('[data-q-down]');
            if (dn) {
                const idx = Number(dn.dataset.qDown);
                if (idx >= 0 && idx < execQueue.length - 1) {
                    [execQueue[idx + 1], execQueue[idx]] = [execQueue[idx], execQueue[idx + 1]];
                    execQueueCursor = 0;
                    renderExecQueue();
                }
                return;
            }
            const rm = e.target.closest('[data-q-remove]');
            if (rm) {
                const rmIdx = Number(rm.dataset.qRemove);
                if (rmIdx >= 0 && rmIdx < execQueue.length) {
                    const [removed] = execQueue.splice(rmIdx, 1);
                    const prevCursor = execQueueCursor;
                    if (rmIdx < execQueueCursor) execQueueCursor = Math.max(0, execQueueCursor - 1);
                    if (execQueueCursor >= execQueue.length) execQueueCursor = 0;
                    renderExecQueue();
                    showToast(`已移除队列项：${removed.cmd}`, false, () => {
                        execQueue.splice(Math.min(rmIdx, execQueue.length), 0, removed);
                        execQueueCursor = prevCursor;
                        renderExecQueue();
                        showToast('已恢复队列项');
                    });
                }
                return;
            }
            const row = e.target.closest('[data-q-idx]');
            if (row) copyExecQueueAt(Number(row.dataset.qIdx));
        });
        $('queueSaveComboBtn').addEventListener('click', () => {
            if (!execQueue.length) return;
            const seed = {
                name: '我的快捷队列',
                desc: `从临时队列保存（共 ${execQueue.length} 步）`,
                requireTag: false,
                steps: execQueue.map((x) => ({
                    cmd: x.cmd,
                    note: x.note || x.name
                }))
            };
            queueDock.classList.remove('is-open');
            openComboEditorMode(true, seed, false);
            openModal('comboModalOverlay', openComboModalBtn);
        });
        const toggleGuardFab = $('toggleGuardFab'),
            toggleGuardCount = $('toggleGuardCount'),
            toggleGuardPanel = $('toggleGuardPanel');
        const toggleGuardList = $('toggleGuardList');

        function closeToggleGuard() {
            if (!toggleGuardPanel.classList.contains('is-open')) return;
            toggleGuardPanel.classList.remove('is-open');
            toggleGuardFab.setAttribute('aria-expanded', 'false');
        }

        function renderToggleGuard() {
            const list = Array.from(activeToggleCmds);
            toggleGuardCount.textContent = `(${list.length})`;
            toggleGuardFab.classList.toggle('is-visible', list.length > 0);
            if (!list.length) {
                closeToggleGuard();
                toggleGuardList.replaceChildren();
                if (typeof onPipSyncHook === 'function') onPipSyncHook();
                return;
            }
            toggleGuardList.replaceChildren(...list.map((cmd) => el('div', {
                cls: 'toggle-guard-row'
            }, el('div', {
                cls: 'toggle-guard-info'
            }, el('div', {
                cls: 'toggle-guard-cmd'
            }, cmd), el('div', {
                cls: 'toggle-guard-sub'
            }, TOGGLE_DESC_MAP[cmd] || '控制台开关指令')), el('button', {
                type: 'button',
                cls: 'tool-btn is-accent',
                css: 'padding:0.28rem 0.62rem;font-size:11.5px;flex-shrink:0;',
                data: {
                    turnOffToggle: cmd
                }
            }, '复制关闭'))));
            if (typeof onPipSyncHook === 'function') onPipSyncHook();
        }
        toggleGuardFab.addEventListener('click', (e) => {
            e.stopPropagation();
            closeHistory();
            const open = toggleGuardPanel.classList.toggle('is-open');
            toggleGuardFab.setAttribute('aria-expanded', String(open));
        });
        $('resetToggleGuardBtn').addEventListener('click', () => {
            const prev = Array.from(activeToggleCmds);
            activeToggleCmds.clear();
            prev.forEach(syncToggleBadges);
            renderToggleGuard();
            showToast('已重置全部开关追踪状态');
        });
        toggleGuardList.addEventListener('click', async (e) => {
            const btn = e.target.closest('[data-turn-off-toggle]');
            if (!btn) return;
            const cmd = btn.dataset.turnOffToggle;
            try {
                await copyText(cmd);
                pushHistory(cmd, `关闭开关：${TOGGLE_DESC_MAP[cmd]||cmd}`, {
                    trackToggle: false,
                    trackUsage: false
                });
                activeToggleCmds.delete(cmd);
                syncToggleBadges(cmd);
                renderToggleGuard();
                showToast(`已复制「${cmd}」，粘贴回控制台即可关闭`);
            } catch (_) {
                showToast('复制失败', true);
            }
        });
        document.addEventListener('click', (e) => {
            if (toggleGuardPanel.classList.contains('is-open') && !toggleGuardPanel.contains(e.target) && !toggleGuardFab.contains(e.target)) {
                closeToggleGuard();
            }
        });

        function resolveCardKeyFromCmd(cleanCmd) {
            const tokens = cleanCmd.split(' ');
            const head = (tokens[0] || '').toLowerCase();
            for (let i = 0; i < customItems.length; i++) {
                const lc = customItems[i].cmd.toLowerCase();
                if (cleanCmd.toLowerCase() === lc || cleanCmd.toLowerCase().startsWith(`${lc} `)) {
                    return customItems[i].id;
                }
            }
            if ((head === 'event' || head === 'testevent') && tokens[1]) {
                const ev = cmdIndex.byEventId.get(tokens[1].toLowerCase());
                if (ev) return getCardKey(ev);
            } else if (head === 'add_trait' && tokens[1]) {
                const tr = cmdIndex.byMonarchTrait.get(tokens[1].toLowerCase());
                if (tr) return getCardKey(tr);
            } else if (head === 'set_leader_trait' && tokens[1]) {
                const tr = cmdIndex.byLeaderTrait.get(tokens[1].toLowerCase());
                if (tr) return getCardKey(tr);
            } else if (head === 'change_religion' && tokens[1]) {
                const relTok = tokens.length === 2 ? tokens[1] : tokens[2];
                const rel = relTok ? cmdIndex.byReligion.get(relTok.toLowerCase()) : null;
                if (rel) return getCardKey(rel);
            } else {
                const base = cmdIndex.byBaseCmd.get(head);
                if (base) return getCardKey(base);
            }
            return '';
        }
        onHistoryPushHook = (cleanCmd, opts) => {
            const head = (cleanCmd.split(' ')[0] || '').toLowerCase();
            if (opts.trackToggle !== false && TOGGLE_CMD_SET.has(head)) {
                if (activeToggleCmds.has(head)) activeToggleCmds.delete(head);
                else activeToggleCmds.add(head);
                syncToggleBadges(head);
                renderToggleGuard();
            }
            if (opts.trackUsage !== false) {
                const key = opts.cardKey || resolveCardKeyFromCmd(cleanCmd);
                if (key) recordCardUsage(key);
            }
        };
        const contextSmartBar = $('contextSmartBar');
        const COUNTRY_FAMILY_MAP = {
            PRU: ['PRU', 'BRA', 'TEU'],
            BRA: ['BRA', 'PRU'],
            TEU: ['TEU', 'PRU', 'GER'],
            SPA: ['SPA', 'CAS', 'ARA'],
            CAS: ['CAS', 'SPA'],
            ARA: ['ARA', 'SPA', 'ROM'],
            GBR: ['GBR', 'ENG', 'SCO'],
            ENG: ['ENG', 'GBR'],
            SCO: ['SCO', 'GBR'],
            RUS: ['RUS', 'MOS'],
            MOS: ['MOS', 'RUS'],
            QNG: ['QNG', 'MCH', 'MJZ', 'MNG'],
            MCH: ['MCH', 'MJZ', 'QNG'],
            MJZ: ['MJZ', 'MCH', 'QNG'],
            MNG: ['MNG', 'QNG'],
            NED: ['NED', 'HOL', 'BUR'],
            HOL: ['HOL', 'NED'],
            BUR: ['BUR', 'LOT', 'NED'],
            LOT: ['LOT', 'BUR'],
            JAP: ['JAP', 'ASK', 'ODA'],
            ASK: ['ASK', 'JAP'],
            ODA: ['ODA', 'JAP'],
            PLC: ['PLC', 'POL'],
            POL: ['POL', 'PLC'],
            ITA: ['ITA', 'LAN', 'VEN', 'MLO', 'NAP'],
            LAN: ['LAN', 'ITA'],
            VEN: ['VEN', 'ITA'],
            PER: ['PER', 'ARL', 'QOM', 'ERS'],
            ARL: ['ARL', 'PER'],
            QOM: ['QOM', 'PER'],
            ERS: ['ERS', 'PER'],
            INC: ['INC', 'CSU'],
            CSU: ['CSU', 'INC'],
            MUG: ['MUG', 'TIM'],
            TIM: ['TIM', 'MUG'],
            YUA: ['YUA', 'OIR', 'MGE'],
            OIR: ['OIR', 'YUA', 'MGE'],
            MGE: ['MGE', 'YUA', 'KAZ', 'GLH'],
            SCA: ['SCA', 'SWE', 'DAN'],
            SWE: ['SWE', 'SCA'],
            DAN: ['DAN', 'SCA'],
            AUH: ['AUH', 'HAB', 'HUN'],
            HAB: ['HAB', 'AUH'],
            HUN: ['HUN', 'HAB', 'AUH'],
            BOH: ['BOH', 'HLR'],
            HLR: ['HLR', 'HAB', 'BOH'],
            SWI: ['SWI', 'GER'],
            BAV: ['BAV', 'UBV', 'GER'],
            UBV: ['UBV', 'BAV', 'GER'],
            SAX: ['SAX', 'GER'],
            GER: ['GER', 'PRU', 'BAV', 'SAX'],
            SER: ['SER', 'BYZ'],
            BYZ: ['BYZ', 'ROM'],
            ROM: ['ROM', 'BYZ', 'ARA', 'ITA'],
            MAM: ['MAM', 'EGY', 'ARB'],
            EGY: ['EGY', 'MAM', 'ARB'],
            ARB: ['ARB', 'MAM', 'EGY'],
            ETH: ['ETH', 'AKS'],
            AKS: ['AKS', 'ETH'],
            MOR: ['MOR', 'ADU'],
            ADU: ['ADU', 'MOR', 'GRA'],
            MAL: ['MAL', 'SON'],
            ZAN: ['ZAN', 'ZIM'],
            VIJ: ['VIJ', 'BHA'],
            BHA: ['BHA', 'VIJ'],
            BAH: ['BAH', 'DEC', 'HIN'],
            DEC: ['DEC', 'BAH', 'HIN'],
            HIN: ['HIN', 'BAH', 'DLH', 'BNG'],
            BNG: ['BNG', 'HIN'],
            DLH: ['DLH', 'HIN'],
            AYU: ['AYU', 'SIA'],
            SIA: ['SIA', 'AYU'],
            MAJ: ['MAJ', 'MSA'],
            MLC: ['MLC', 'MSA'],
            MSA: ['MSA', 'MAJ', 'MLC'],
            DAI: ['DAI'],
            TAU: ['TAU'],
            KAZ: ['KAZ', 'GLH', 'MGE'],
            GLH: ['GLH', 'KAZ', 'GOL', 'MGE'],
            USA: ['USA', 'GBR']
        };
        const FLAVOR_EVENTS_BY_TAG = new Map();
        BUILTIN_DATA.forEach((e) => {
            if (e.type === 'event' && Array.isArray(e.presets)) {
                e.presets.forEach((p) => {
                    if (typeof p === 'object' && p.val) {
                        const k = p.val.toUpperCase();
                        if (!FLAVOR_EVENTS_BY_TAG.has(k)) FLAVOR_EVENTS_BY_TAG.set(k, []);
                        FLAVOR_EVENTS_BY_TAG.get(k).push(e);
                    }
                });
            }
        });
        let contextBarHiddenForKey = '';

        function renderContextSmartBar() {
            const activeTag = globalLinkEnabled ? globalTag : '',
                activeProv = globalLinkEnabled ? globalProv : '';
            const ctxKey = `${activeTag}|${activeProv}`;
            if ((!activeTag && !activeProv) || contextBarHiddenForKey === ctxKey) {
                contextSmartBar.classList.remove('is-visible');
                contextSmartBar.replaceChildren();
                return;
            }
            const chips = [];
            if (activeTag) {
                const cn = COUNTRY_TAG_MAP[activeTag] || describeDynamicTag(activeTag) || activeTag;
                const fam = COUNTRY_FAMILY_MAP[activeTag] || [activeTag];
                const seenEv = new Set();
                const matchedEvs = [];
                for (let fi = 0; fi < fam.length && matchedEvs.length < 5; fi++) {
                    const list = FLAVOR_EVENTS_BY_TAG.get(fam[fi]);
                    if (!list) continue;
                    for (let ei = 0; ei < list.length && matchedEvs.length < 5; ei++) {
                        const ev = list[ei];
                        if (!seenEv.has(ev.cmd)) {
                            seenEv.add(ev.cmd);
                            matchedEvs.push(ev);
                        }
                    }
                }
                matchedEvs.forEach((ev) => chips.push({
                    kind: 'flavor',
                    label: ev.name,
                    cmd: `event ${ev.cmd} ${activeTag}`,
                    note: `${ev.name} · ${cn} (${activeTag})`
                }));
                chips.push({
                    kind: 'country',
                    label: `切换操控 ${cn}`,
                    cmd: `tag ${activeTag}`,
                    note: `切换操控国家 · ${cn} (${activeTag})`
                }, {
                    kind: 'country',
                    label: `吞并 ${cn}`,
                    cmd: `integrate ${activeTag}`,
                    note: `瞬间吞并 · ${cn} (${activeTag})`
                }, {
                    kind: 'country',
                    label: `附庸 ${cn}`,
                    cmd: `vassalize ${activeTag}`,
                    note: `瞬间附庸 · ${cn} (${activeTag})`
                }, {
                    kind: 'country',
                    label: `清 ${cn} AE`,
                    cmd: `clearae ${activeTag}`,
                    note: `清空包围网 · ${cn} (${activeTag})`
                }, {
                    kind: 'country',
                    label: `给 ${cn} 砸彗星`,
                    cmd: `event 5060 ${activeTag}`,
                    note: `彗星掠过 · ${cn} (${activeTag})`
                });
            }
            if (activeProv) {
                const pLabel = PROV_NAME_MAP[activeProv] ? `${PROV_NAME_MAP[activeProv]} (${activeProv})` : `省份 ${activeProv}`;
                chips.push({
                    kind: 'prov',
                    label: '割地加核',
                    cmd: `own_core ${activeProv}`,
                    note: `直接割地并加核 · ${pLabel}`
                }, {
                    kind: 'prov',
                    label: '同化省份',
                    cmd: `assimilate ${activeProv}`,
                    note: `同化省份 · ${pLabel}`
                }, {
                    kind: 'prov',
                    label: '3级贸易中心',
                    cmd: `center_of_trade 3 ${activeProv}`,
                    note: `提升贸易中心 · ${pLabel} 设为 3 级`
                }, {
                    kind: 'prov',
                    label: '清自治度',
                    cmd: `add_local_autonomy ${activeProv} -100`,
                    note: `调整自治度 · ${pLabel} (-100)`
                }, {
                    kind: 'prov',
                    label: '刷全思潮',
                    cmd: `embrace ${activeProv}`,
                    note: `省份接纳全部思潮 · ${pLabel}`
                }, {
                    kind: 'prov',
                    label: '洗主流文化',
                    cmd: `culture ${activeProv}`,
                    note: `转变文化 · ${pLabel}`
                });
            }
            const parts = [activeTag && `国家：${formatTargetLabel(activeTag)}`, activeProv && `省份：${formatTargetLabel(activeProv,true)}`].filter(Boolean);
            const matchedRise = activeTag ? NATION_RISE_PRESETS.find((p) => (Array.isArray(p.tags) && p.tags.includes(activeTag)) || (Array.isArray(p.selfTags) && p.selfTags.includes(activeTag))) : null;
            contextSmartBar.replaceChildren(el('div', {
                cls: 'context-smart-head'
            }, el('span', {
                cls: 'context-smart-title'
            }, createIcon('#i-magic'), `智能推荐 · ${parts.join(' + ')}（点胶囊即复制，点 + 入队列）`), el('button', {
                type: 'button',
                cls: 'tool-btn is-ghost',
                css: 'padding:0.16rem 0.48rem;font-size:11px;',
                on: {
                    click: () => {
                        contextBarHiddenForKey = ctxKey;
                        renderContextSmartBar();
                    }
                }
            }, '隐藏')), el('div', {
                cls: 'context-smart-chips'
            }, matchedRise && el('button', {
                type: 'button',
                cls: 'ctx-chip is-rise-jump',
                data: {
                    openRiseId: matchedRise.id
                }
            }, createIcon('#i-crown'), `国家崛起：${matchedRise.name}`), chips.map((c) => el('button', {
                type: 'button',
                cls: 'ctx-chip' + (c.kind === 'flavor' ? ' is-flavor' : (c.kind === 'prov' ? ' is-prov-act' : '')),
                data: {
                    ctxCopy: c.cmd,
                    ctxNote: c.note,
                    ctxLabel: c.label
                }
            }, `${c.label} `, el('code', null, c.cmd), el('span', {
                cls: 'ctx-chip-q',
                data: {
                    ctxQueue: '1'
                },
                title: '加入临时队列'
            }, '+')))));
            contextSmartBar.classList.add('is-visible');
        }
        contextSmartBar.addEventListener('click', async (e) => {
            const jumpRiseBtn = e.target.closest('[data-open-rise-id]');
            if (jumpRiseBtn) {
                openNationRiseModal(jumpRiseBtn.dataset.openRiseId, jumpRiseBtn);
                return;
            }
            const chip = e.target.closest('.ctx-chip');
            if (!chip) return;
            const cmd = chip.dataset.ctxCopy;
            const note = chip.dataset.ctxNote || resolveCommandNote(cmd);
            const label = chip.dataset.ctxLabel || cmd;
            if (e.target.closest('[data-ctx-queue]')) {
                addToExecQueue(cmd, label, note);
                return;
            }
            try {
                await copyText(cmd);
                pushHistory(cmd, note);
                showToast(`已复制：${cmd}`);
            } catch (_) {
                showToast('复制失败', true);
            }
        });
        const smartIntentPanel = $('smartIntentPanel');
        let primarySmartAction = null;
        const NLP_COUNTRIES = [];
        COUNTRY_TAGS.forEach((c) => {
            if (c.cnLower.length >= 2) NLP_COUNTRIES.push({
                kw: c.cnLower,
                tag: c.tag,
                cn: c.cn,
                len: c.cnLower.length
            });
            c.slang.forEach((s) => {
                const sl = s.toLowerCase();
                if (sl.length >= 2) NLP_COUNTRIES.push({
                    kw: sl,
                    tag: c.tag,
                    cn: c.cn,
                    len: sl.length
                });
            });
        });
        NLP_COUNTRIES.sort((a, b) => b.len - a.len);
        const NLP_PROVS = [];
        HOT_PROVINCES.forEach((p) => {
            const baseCn = p.cnLower.replace(/\s*\([^)]*\)/g, '').trim();
            if (baseCn.length >= 2) NLP_PROVS.push({
                kw: baseCn,
                id: p.id,
                cn: p.cn,
                len: baseCn.length
            });
            p.slang.forEach((s) => {
                const sl = s.toLowerCase();
                if (sl.length >= 2) NLP_PROVS.push({
                    kw: sl,
                    id: p.id,
                    cn: p.cn,
                    len: sl.length
                });
            });
        });
        NLP_PROVS.sort((a, b) => b.len - a.len);
        const NLP_RELIGIONS = BUILTIN_DATA.filter((x) => x.type === 'religion').map((r) => ({
            cmd: r.cmd,
            name: r.name,
            kws: [r.name.toLowerCase(), r.cmd.toLowerCase(), ...(r.alias ? r.alias.toLowerCase().split(/\s+/) : [])].filter((k) => k.length >= 2)
        }));
        const NLP_TRAITS = BUILTIN_DATA.filter((x) => x.type === 'monarch').map((t) => ({
            cmd: t.cmd,
            name: t.name,
            effect: t.effect,
            kws: [t.name.toLowerCase(), t.cmd.toLowerCase(), ...(t.name === '长生不老' ? ['永生', '不死'] : [])]
        }));
        const NLP_ESTATES = [
            ['贵族', 'estate_nobles'],
            ['市民', 'estate_burghers'],
            ['教士', 'estate_church'],
            ['宦官', 'estate_eunuchs'],
            ['哥萨克', 'estate_cossacks'],
            ['齐米', 'estate_dhimmi'],
            ['游牧', 'estate_nomadic_tribes'],
            ['婆罗门', 'estate_brahmins'],
            ['马拉塔', 'estate_maratha'],
            ['吠舍', 'estate_vaisyas'],
            ['耆那', 'estate_jains'],
            ['拉杰普特', 'estate_rajput'],
            ['耶尼切里', 'estate_janissaries'],
            ['红头军', 'estate_qizilbash'],
            ['古拉姆', 'estate_ghulams']
        ];
        const NLP_IDEAS = [
            ['行政', 'administrative_ideas'],
            ['外交', 'diplomatic_ideas'],
            ['数量', 'quantity_ideas'],
            ['质量', 'quality_ideas'],
            ['进攻', 'offensive_ideas'],
            ['防御', 'defensive_ideas'],
            ['宗教', 'religious_ideas'],
            ['人文', 'humanist_ideas'],
            ['经济', 'economic_ideas'],
            ['创新', 'innovativeness_ideas'],
            ['基础设施', 'infrastructure_ideas'],
            ['扩张', 'expansion_ideas'],
            ['探索', 'exploration_ideas'],
            ['贸易', 'trade_ideas'],
            ['影响', 'influence_ideas'],
            ['谍报', 'spy_ideas'],
            ['宫廷', 'court_ideas'],
            ['海运', 'maritime_ideas'],
            ['海军', 'naval_ideas'],
            ['贵族', 'aristocracy_ideas'],
            ['财阀', 'plutocracy_ideas'],
            ['雇佣兵', 'mercenary_ideas'],
            ['神权', 'theocracy_gov_ideas'],
            ['游牧', 'horde_gov_ideas'],
            ['土著', 'indigenous_ideas']
        ];
        const NLP_INSTITUTIONS = [
            ['封建', 'feudalism', '封建制'],
            ['文艺复兴', 'renaissance', '文艺复兴'],
            ['殖民主义', 'new_world_i', '殖民主义'],
            ['印刷', 'printing_press', '印刷机'],
            ['全球贸易', 'global_trade', '全球贸易'],
            ['工厂', 'manufactories', '工厂制度'],
            ['启蒙', 'enlightenment', '启蒙运动'],
            ['工业', 'industrialization', '工业化']
        ];

        function parseSmartNumber(str) {
            const m = str.match(/(-?\d+(?:\.\d+)?)\s*(万|w|千|k|百)?/i);
            if (!m) return null;
            let num = parseFloat(m[1]);
            const unit = (m[2] || '').toLowerCase();
            if (unit === '万' || unit === 'w') num *= 10000;
            else if (unit === '千' || unit === 'k') num *= 1000;
            else if (unit === '百') num *= 100;
            return {
                value: Math.round(num * 100) / 100,
                hasUnit: Boolean(unit),
                unit
            };
        }
        const ASCII_KW_RE_CACHE = new Map();

        function matchKeywordSafely(lowerText, kw) {
            if (!kw) return false;
            if (/^[a-z0-9_]+$/.test(kw)) {
                let re = ASCII_KW_RE_CACHE.get(kw);
                if (!re) {
                    const safeKw = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    re = new RegExp(`(?:^|[^a-z0-9_])${safeKw}(?:$|[^a-z0-9_])`, 'i');
                    ASCII_KW_RE_CACHE.set(kw, re);
                }
                return re.test(lowerText);
            }
            return lowerText.includes(kw);
        }
        const NLP_TAG_STOPWORDS = new Set(['ADM', 'DIP', 'MIL', 'TAG', 'OWN', 'AGE', 'ADD', 'SET', 'ALL', 'FOW', 'RUN', 'NEW', 'MAX', 'MIN', 'WAR', 'DIE', 'YES', 'NOT', 'THE', 'FOR', 'AND', 'CAN', 'GET', 'USE', 'OFF', 'CAT', 'COT', 'MAP', 'MOD', 'DEV', 'GOV', 'INF', 'CAV', 'ART']);

        function extractCountryEntity(raw) {
            const lower = raw.toLowerCase();
            const tagRe = /(?:^|[\s，,。])([a-zA-Z]{3}|[CDKTEcdkte]\d{2})(?=$|[\s，,。])/g;
            let tm;
            while ((tm = tagRe.exec(raw)) !== null) {
                const up = tm[1].toUpperCase();
                if (NLP_TAG_STOPWORDS.has(up)) continue;
                if (COUNTRY_TAG_MAP[up] || describeDynamicTag(up)) {
                    return {
                        tag: up,
                        cn: COUNTRY_TAG_MAP[up] || describeDynamicTag(up)
                    };
                }
            }
            for (let i = 0; i < NLP_COUNTRIES.length; i++) {
                const c = NLP_COUNTRIES[i];
                if (matchKeywordSafely(lower, c.kw)) return {
                    tag: c.tag,
                    cn: c.cn
                };
            }
            return null;
        }

        function extractProvEntity(raw) {
            const lower = raw.toLowerCase();
            for (let i = 0; i < NLP_PROVS.length; i++) {
                const p = NLP_PROVS[i];
                if (matchKeywordSafely(lower, p.kw)) return {
                    id: p.id,
                    cn: p.cn
                };
            }
            const idMatch = raw.match(/(?:省份?|id|#)\s*(\d{1,4})/i);
            if (idMatch) return {
                id: idMatch[1],
                cn: PROV_NAME_MAP[idMatch[1]] || `省份 ${idMatch[1]}`
            };
            return null;
        }
        const SINGLE_TOKEN_CMD_SET = new Set(['cv','help','add_heir','yesman', 'fast_colonize', 'ti', 'fow', 'winwars', 'aiview', 'powerpoints', 'adm', 'dip', 'mil', 'cash', 'manpower', 'stability', 'prestige', 'reformprogress', 'splendor', 'die', 'kill_heir', 'ai', 'add_cardinal', 'clear', 'autosave', 'bearhaslanded', 'debug_mode']);

        function inspectRawConsoleCommand(raw) {
            const clean = sanitizeArg(raw);
            if (!clean || /[\u4e00-\u9fa5]/.test(clean)) return null;
            const tokens = clean.split(' ');
            const head = tokens[0].toLowerCase();
            const knownHeads = new Set([...__D.CORE_COMMANDS.filter(x=>x.type==="breakthrough").map(x=>x.cmd),'event', 'testevent', 'add_trait', 'set_leader_trait', 'change_religion', 'center_of_trade', 'manpower', 'cash', 'sailors', 'powerpoints', 'adm', 'dip', 'mil', 'stability', 'prestige', 'legitimacy', 'add_republican_tradition', 'horde_unity', 'devotion', 'corrupt', 'exhaust', 'inflation', 'imperial_authority', 'absolutism', 'reformprogress', 'army_professionalism', 'army_tradition', 'navy_tradition', 'innovativeness', 'splendor', 'tech', 'army_drill', 'crownland', 'own_core', 'assimilate', 'own', 'control', 'add_core', 'add_claim', 'add_permanent_claim', 'culture', 'embrace', 'colonize', 'tag', 'integrate', 'annex', 'vassalize', 'create_march', 'form_union', 'clearae', 'add_cb', 'add_opinion', 'add_liberty_desire', 'add_loyalty', 'add_idea_group', 'add_prosperity', 'add_devastation', 'add_local_autonomy', 'add_baseunrest', 'leader', 'admiral', 'die', 'kill_heir', 'age_ruler', 'age_heir', 'add_pi', 'add_pa', 'church_power', 'authority', 'date', 'age', 'combat_dice', 'bearhaslanded', 'yesman', 'fast_colonize', 'ti', 'fow', 'winwars', 'ai', 'aiview', 'add_cardinal', 'clear', 'autosave', 'debug_mode']);
            if (!knownHeads.has(head)) return null;
            if (tokens.length < 2 && !SINGLE_TOKEN_CMD_SET.has(head)) return null;
            const results = [];
            let isWarn = false;
            if (head === 'center_of_trade' && tokens.length === 3 && Number(tokens[1]) > 3 && /^[0-3]$/.test(tokens[2])) {
                const fixed = `center_of_trade ${tokens[2]} ${tokens[1]}`;
                isWarn = true;
                results.push({
                    cmd: fixed,
                    desc: `检测到参数顺序写反：应为「等级[0-3] 省份ID」→ ${resolveCommandNote(fixed)}`,
                    warn: `你输入的「${clean}」会把等级当省份，建议一键使用上方修正指令。`,
                    isFix: true
                });
            }
            if (head === 'change_religion' && tokens.length === 3 && cmdIndex.byReligion.has(tokens[1].toLowerCase()) && !cmdIndex.byReligion.has(tokens[2].toLowerCase())) {
                const fixed = `change_religion ${tokens[2]} ${tokens[1].toLowerCase()}`;
                isWarn = true;
                results.push({
                    cmd: fixed,
                    desc: `检测到转教参数写反：带目标时应为「change_religion 目标 宗教」→ ${resolveCommandNote(fixed)}`,
                    warn: `原输入「${clean}」在游戏内无法生效，已自动调整顺序。`,
                    isFix: true
                });
            }
            if ((head === 'event' || head === 'testevent') && tokens[1] && PROVINCE_EVENT_IDS.has(tokens[1].toLowerCase()) && (tokens[2] ? !/^[1-9]\d*$/.test(tokens[2]) : head==='event')) {
                isWarn = true;
                const fixedProv = globalLinkEnabled && globalProv ? globalProv : '';
                const fixed = fixedProv ? `${head} ${tokens[1]} ${fixedProv}` : 'debug_mode';
                results.push({
                    cmd: fixed,
                    desc: `纠错建议：${tokens[1]} 是省份事件，请填写有效的数字省份 ID`,
                    warn: fixedProv ? `已自动替换为你当前的全局省份 ${formatTargetLabel(globalProv,true)}` : '请先用 debug_mode 核对省份 ID，再填写正确的目标。',
                    isFix: true
                });
            }
            if (head==='event' && tokens[1] && tokens[2] && cmdIndex.byEventId.get(tokens[1].toLowerCase())?.inputType==='optional_tag' && !/^(?:[a-z][a-z0-9]{2}|K100)$/i.test(tokens[2])) {
                isWarn = true;
                results.push({cmd:'debug_mode',desc:'此事件需要国家代码，留空时作用于本国',warn:'请用 debug_mode 查明目标国家代码，再通过事件触发器拼接。',isFix:true});
            }
            if (['event','testevent'].includes(head) && tokens[1]) {
                const alternatives = new Map([['flavor_fra.3104','flavor_fra.9100'],['court_and_country.1','court_and_country_events.1'],['court_and_country.100','court_and_country_events.100']]);
                const alt = alternatives.get(tokens[1].toLowerCase());
                if (alt) {
                    isWarn = true;
                    results.push({cmd:[head,alt,...tokens.slice(2)].join(' '),desc:'可选的原版事件编号',warn:'请确认事件名称与当前游戏版本，模组可能另有编号。',isFix:true});
                }
            }
            if (head === 'add_loyalty' && tokens.length === 3 && /^-?\d+(?:\.\d+)?$/.test(tokens[1]) && /^estate_/i.test(tokens[2])) {
                const fixed = `add_loyalty ${tokens[2].toLowerCase()} ${tokens[1]}`;
                isWarn = true;
                results.push({
                    cmd: fixed,
                    desc: `检测到阶层忠诚参数顺序写反：应为「add_loyalty 阶层代码 数值」→ ${resolveCommandNote(fixed)}`,
                    warn: `原输入「${clean}」顺序有误，已自动交换为可执行格式。`,
                    isFix: true
                });
            }
            if (head === 'manpower' && /^\d+$/.test(tokens[1]) && Number(tokens[1]) >= 5000) {
                const num = Number(tokens[1]);
                const converted = Math.max(1, Math.round(num / 1000));
                isWarn = true;
                results.push({
                    cmd: `manpower ${converted}`,
                    desc: `单位纠偏：获取 ${converted>=10?(converted/10)+' 万':(converted*1000)} 人力`,
                    warn: `注意：manpower 单位为“千”，输入 ${num} 等于 ${(num/10).toLocaleString()} 万人力（易溢出），若只需 ${num.toLocaleString()} 请用上方指令。`,
                    isFix: true
                });
            }
            if (results.length === 0) {
                const note = resolveCommandNote(clean);
                results.push({
                    cmd: clean,
                    desc: `指令释义：${note}`,
                    isPrimary: true
                });
            }
            return {
                badge: isWarn ? '🛡️ 智能指令体检 · 发现易错坑点' : '🔍 指令智能翻译器',
                hint: '直接点击复制或加入队列',
                isWarn,
                items: results
            };
        }

        function parseNaturalIntent(raw) {
            const q = sanitizeArg(raw);
            if (!q || q.length < 2) return null;
            const inspected = inspectRawConsoleCommand(q);
            if (inspected) return inspected;
            const lower = q.toLowerCase();
            const country = extractCountryEntity(q);
            let prov = extractProvEntity(q);
            if (!prov && /(?:升|贸易中心|港|割|占领|同化|洗文化|转文化|改文化|自治|繁荣|荒废|思潮|接纳|殖民)/.test(q)) {
                const bareProvM = q.match(/(?:^|[\s给把将])(\d{1,4})(?=[\s省升割同洗降清加刷满])/);
                if (bareProvM && Number(bareProvM[1]) >= 1 && Number(bareProvM[1]) <= 5000) {
                    prov = {
                        id: bareProvM[1],
                        cn: PROV_NAME_MAP[bareProvM[1]] || `省份 ${bareProvM[1]}`
                    };
                }
            }
            let numSrc = q;
            if (prov) {
                numSrc = numSrc.replace(new RegExp(`(?:省份?|id|#)?\\s*${prov.id}(?!\\d)`, 'i'), ' ');
            }
            const numInfo = parseSmartNumber(numSrc);
            const effTag = (country && country.tag) || (globalLinkEnabled ? globalTag : '');
            const effTagLabel = effTag ? formatTargetLabel(effTag) : '本国';
            const effProv = (prov && prov.id) || (globalLinkEnabled ? globalProv : '');
            const effProvLabel = effProv ? formatTargetLabel(effProv, true) : '';
            const items = [];
            let queuePack = null;
            if (/刷神君|我要神君|666神君|完美神君/.test(q)) {
                items.push({
                    cmd: 'event 9469',
                    desc: '闪耀的星 · 三选一单项为 6 神君继承人',
                    isPrimary: true
                });
                items.push({
                    cmd: 'event dynastic_events.3',
                    desc: '才华横溢的女儿 · 高三围女继承人 (可选 13 岁继承人，三项各加 3)'
                });
                queuePack = {
                    label: '继承人与现任君主特质 · 4 步',
                    steps: [{
                        cmd: 'event 9469',
                        name: '闪耀的星',
                        note: '刷出高属性继承人'
                    }, {
                        cmd: 'age_heir 15',
                        name: '调整继承人年龄',
                        note: '已成年请跳过。后续特质加给现任君主。'
                    }, {
                        cmd: 'add_trait immortal_personality',
                        name: '长生不老',
                        note: '赋予永生特质'
                    }, {
                        cmd: 'add_trait strict_personality',
                        name: '严厉',
                        note: '训练度 +5.0%'
                    }]
                };
            } else if (/开局起飞|怎么破局|穷死了|一键破局|缺钱缺兵/.test(q)) {
                items.push({
                    cmd: 'cash 10000',
                    desc: '启动资金 +10,000 金币',
                    isPrimary: true
                });
                queuePack = {
                    label: '导入起飞 5 步队列',
                    steps: [{
                        cmd: 'cash 10000',
                        name: '获取金钱',
                        note: '10000 起步资金'
                    }, {
                        cmd: 'manpower 100',
                        name: '获取人力',
                        note: '10 万预备人力'
                    }, {
                        cmd: 'powerpoints',
                        name: '三围点数全满',
                        note: '行政/外交/军事全满'
                    }, {
                        cmd: 'stability 3',
                        name: '增加稳定度',
                        note: '稳定度增加 3，最多达到 +3'
                    }, {
                        cmd: 'corrupt 0',
                        name: '设置腐败度',
                        note: '腐败清零'
                    }]
                };
            } else if (/宫廷与国家|拿满专制|专制毕业/.test(q)) {
                items.push({
                    cmd: 'absolutism 100',
                    desc: '第一步：增加 100 专制度，核实当前上限与结算档位',
                    isPrimary: true
                });
                queuePack = {
                    label: '导入宫廷与国家 3 步队列',
                    steps: [{
                        cmd: 'absolutism 100',
                        name: '专制度拉满',
                        note: '检查实际专制度及上限'
                    }, {
                        cmd: 'event court_and_country_events.1',
                        name: '宫廷与国家·爆发',
                        note: '测试灾难开场事件，不会复现完整流程'
                    }, {
                        cmd: 'event court_and_country_events.100',
                        name: '宫廷与国家·结算',
                        note: '测试结局分支，效果取决于当前状态'
                    }]
                };
            } else if (/打不过|秒赢|无敌|全图战神/.test(q)) {
                items.push({
                    cmd: 'winwars',
                    desc: '当前所有战争分数直接拉满 100%',
                    isPrimary: true
                });
                queuePack = {
                    label: '导入战神 4 步队列',
                    steps: [{
                        cmd: 'winwars',
                        name: '满战争分数',
                        note: '所有战争分数 100%'
                    }, {
                        cmd: 'leader 6 6 6 6',
                        name: '6666 陆军神将',
                        note: '生成满属性将领'
                    }, {
                        cmd: 'army_tradition 100',
                        name: '陆军传统拉满',
                        note: '陆军传统 100'
                    }, {
                        cmd: 'army_professionalism 100',
                        name: '陆军职业度拉满',
                        note: '陆军职业度 100'
                    }]
                };
            }
            if (/彗星|砸/.test(q) && (country || /彗星/.test(q))) {
                const t = country ? country.tag : (globalLinkEnabled ? globalTag : '');
                const cmd = t ? `event 5060 ${t}` : 'event 5060';
                items.push({
                    cmd,
                    desc: t ? `定向给 ${formatTargetLabel(t)} 砸彗星（稳定度 -1）` : '彗星掠过（稳定度 -1；加上国名可定向砸宿敌）',
                    isPrimary: items.length === 0,
                    setTag: country ? country.tag : ''
                });
                if (country) {
                    queuePack = {
                        label: `导入搞崩 ${country.cn} 队列`,
                        steps: [{
                            cmd: `event 5060 ${country.tag}`,
                            name: '砸彗星',
                            note: `${country.cn} 稳定度 -1`
                        }, {
                            cmd: `event civil_war.1 ${country.tag}`,
                            name: '引爆内战',
                            note: `${country.cn} 触发内战灾难`
                        }, {
                            cmd: `die ${country.tag}`,
                            name: '君主暴毙',
                            note: `${country.cn} 君主死亡`
                        }, {
                            cmd: `kill_heir ${country.tag}`,
                            name: '继承人暴毙',
                            note: `${country.cn} 继承人死亡`
                        }]
                    };
                }
            }
            if (/炸明|明爆/.test(q)) {
                items.push({
                    cmd: 'event ming_crisis.1 MNG',
                    desc: '触发大明危机灾难（炸明）',
                    isPrimary: items.length === 0,
                    setTag: 'MNG'
                });
            }
            if (/(?:钱|金币|资金)/.test(q) && !/省钱|赚钱/.test(q)) {
                const amt = numInfo ? Math.round(numInfo.value) : 5000;
                items.push({
                    cmd: `cash ${amt}`,
                    desc: `增加 ${amt.toLocaleString()} 金币`,
                    isPrimary: items.length === 0
                });
            }
            if (/(?:人力|兵源|兵力)/.test(q)) {
                let amt = 50;
                let note = '增加 5 万人力（默认 50 × 千）';
                if (numInfo) {
                    if (numInfo.hasUnit || numInfo.value >= 1000) {
                        amt = Math.max(1, Math.round(numInfo.value / 1000));
                        note = `已自动按千换算：${numInfo.value.toLocaleString()} 人力 = manpower ${amt}`;
                    } else {
                        amt = Math.round(numInfo.value);
                        note = `增加 ${amt} 千（${(amt/10).toFixed(1)} 万）人力`;
                    }
                }
                items.push({
                    cmd: `manpower ${amt}`,
                    desc: note,
                    isPrimary: items.length === 0
                });
            }
            if (/水手/.test(q)) {
                const amt = numInfo ? Math.round(numInfo.value) : 5000;
                items.push({
                    cmd: `sailors ${amt}`,
                    desc: `增加 ${amt.toLocaleString()} 水手`,
                    isPrimary: items.length === 0
                });
            }
            if (/满三围|三围全满|拉满点数|全点数/.test(q)) {
                items.push({
                    cmd: 'powerpoints',
                    desc: '行政 / 外交 / 军事点数同时拉满',
                    isPrimary: items.length === 0
                });
            } else {
                if (/(?:行政点|绿点|纸点)/.test(q)) {
                    const amt = numInfo ? Math.round(numInfo.value) : 999;
                    items.push({
                        cmd: `adm ${amt}`,
                        desc: `增加 ${amt} 行政点数`,
                        isPrimary: items.length === 0
                    });
                }
                if (/(?:外交点|蓝点|鸟点|鸽子点)/.test(q)) {
                    const amt = numInfo ? Math.round(numInfo.value) : 999;
                    items.push({
                        cmd: `dip ${amt}`,
                        desc: `增加 ${amt} 外交点数`,
                        isPrimary: items.length === 0
                    });
                }
                if (/(?:军事点|红点|剑点)/.test(q)) {
                    const amt = numInfo ? Math.round(numInfo.value) : 999;
                    items.push({
                        cmd: `mil ${amt}`,
                        desc: `增加 ${amt} 军事点数`,
                        isPrimary: items.length === 0
                    });
                }
            }
            if (/(?:清腐败|降腐败|去腐败|零腐败)/.test(q)) {
                items.push({
                    cmd: 'corrupt 0',
                    desc: '立刻将腐败度清零',
                    isPrimary: items.length === 0
                });
            }
            if (/(?:清厌战|降厌战|减厌战)/.test(q)) {
                const amt = numInfo ? -Math.abs(Math.round(numInfo.value)) : -20;
                items.push({
                    cmd: `exhaust ${amt}`,
                    desc: `降低厌战度 (${amt})`,
                    isPrimary: items.length === 0
                });
            }
            if (/(?:清通胀|降通胀|减通胀|通货膨胀)/.test(q)) {
                const amt = numInfo ? -Math.abs(Math.round(numInfo.value)) : -10;
                items.push({
                    cmd: `inflation ${amt}`,
                    desc: `降低通货膨胀 (${amt})`,
                    isPrimary: items.length === 0
                });
            }
            if (/(?:满稳定|加稳定|稳定)/.test(q) && (numInfo || /满|加|拉满/.test(q))) {
                const amt = numInfo ? Math.round(numInfo.value) : 3;
                items.push({
                    cmd: `stability ${amt}`,
                    desc: `调整稳定度 (${amt>0?'+'+amt:amt})`,
                    isPrimary: items.length === 0
                });
            }
            if (/(?:满专制|加专制|专制度)/.test(q) && (numInfo || /满|加/.test(q))) {
                const amt = numInfo ? Math.round(numInfo.value) : 100;
                items.push({
                    cmd: `absolutism ${amt}`,
                    desc: `增加 ${amt} 专制度`,
                    isPrimary: items.length === 0
                });
            }
            if (/(?:改革进度|政府改革)/.test(q) && (numInfo || /加|满/.test(q))) {
                const amt = numInfo ? Math.round(numInfo.value) : 500;
                items.push({
                    cmd: `reformprogress ${amt}`,
                    desc: `增加 ${amt} 政府改革进度`,
                    isPrimary: items.length === 0
                });
            }
            if (/(?:满天命|加天命)/.test(q) || (/天命/.test(q) && numInfo)) {
                const amt = numInfo ? Math.round(numInfo.value) : 100;
                items.push({
                    cmd: `mandate ${amt}`,
                    desc: `增加 ${amt} 中华天命`,
                    isPrimary: items.length === 0
                });
            }
            if (/(?:满权威|帝国权威)/.test(q) && (numInfo || /满|加/.test(q))) {
                const amt = numInfo ? Math.round(numInfo.value) : 100;
                items.push({
                    cmd: `imperial_authority ${amt}`,
                    desc: `增加 ${amt} 神罗帝国权威`,
                    isPrimary: items.length === 0
                });
            }
            if (/(?:升|加|提).*科技/.test(q)) {
                const amt = numInfo ? Math.round(numInfo.value) : 1;
                items.push({
                    cmd: `tech ${amt}`,
                    desc: `同时提升三项科技 +${amt} 级`,
                    isPrimary: items.length === 0
                });
            }
            if (country && /(?:切换|切到|切|换国|换|玩)/.test(q)) {
                items.push({
                    cmd: `tag ${country.tag}`,
                    desc: `切换操控国家为 ${country.cn} (${country.tag})`,
                    isPrimary: items.length === 0,
                    setTag: country.tag
                });
            }
            if (country && /(?:吞并|吃掉|合并|吃)/.test(q)) {
                items.push({
                    cmd: `integrate ${country.tag}`,
                    desc: `瞬间吞并 ${country.cn} 并自动加核`,
                    isPrimary: items.length === 0,
                    setTag: country.tag
                });
                items.push({
                    cmd: `annex ${country.tag}`,
                    desc: `无核直接吞并 ${country.cn}`
                });
            }
            if (country && /(?:附庸|小弟|属国)/.test(q)) {
                items.push({
                    cmd: `vassalize ${country.tag}`,
                    desc: `立刻附庸 ${country.cn} (${country.tag})`,
                    isPrimary: items.length === 0,
                    setTag: country.tag
                });
            }
            if (country && /(?:卫戍|马奇)/.test(q)) {
                items.push({
                    cmd: `create_march ${country.tag}`,
                    desc: `将 ${country.cn} 设为卫戍国`,
                    isPrimary: items.length === 0,
                    setTag: country.tag
                });
            }
            if (country && /(?:联统|pu)/i.test(q)) {
                items.push({
                    cmd: `form_union ${country.tag}`,
                    desc: `立刻与 ${country.cn} 建立联合统治`,
                    isPrimary: items.length === 0,
                    setTag: country.tag
                });
            }
            if (/(?:消|清|去).*(?:ae|包围网)/i.test(q)) {
                const t = effTag;
                items.push({
                    cmd: t ? `clearae ${t}` : 'clearae <国家Tag>',
                    desc: t ? `清空全世界对 ${formatTargetLabel(t)} 的侵略扩张 AE` : '请输入目标国家名或 3 位 Tag（如「消奥斯曼AE」）',
                    isPrimary: items.length === 0,
                    setTag: country ? country.tag : ''
                });
            }
            if (country && /好感|关系/.test(q)) {
                items.push({
                    cmd: `add_opinion ${country.tag}`,
                    desc: `增加 ${country.cn} 对本国的好感度 (+100)`,
                    isPrimary: items.length === 0,
                    setTag: country.tag
                });
            }
            if (country && /(?:宣战|借口|cb)/i.test(q)) {
                let cb = 'cb_conquest',
                    cbName = '征服';
                if (/天命/.test(q)) {
                    cb = 'cb_take_mandate';
                    cbName = '夺取天命';
                } else if (/联统|复辟/.test(q)) {
                    cb = 'cb_restore_personal_union';
                    cbName = '复辟联统';
                } else if (/圣战/.test(q)) {
                    cb = 'cb_crusade';
                    cbName = '圣战';
                } else if (/附庸/.test(q)) {
                    cb = 'cb_vassalize_mission';
                    cbName = '附庸';
                } else if (/帝国主义/.test(q)) {
                    cb = 'cb_imperial';
                    cbName = '帝国主义';
                } else if (/核心|收复/.test(q)) {
                    cb = 'cb_core';
                    cbName = '收复核心';
                } else if (/革命/.test(q)) {
                    cb = 'cb_spread_the_revolution';
                    cbName = '传播革命';
                }
                items.push({
                    cmd: `add_cb ${cb} ${country.tag}`,
                    desc: `获得对 ${country.cn} 的「${cbName}」宣战理由`,
                    isPrimary: items.length === 0,
                    setTag: country.tag
                });
            }
            if (/(?:杀|送走|暴毙).*(?:继承人|太子|储君)/.test(q)) {
                const cmd = effTag ? `kill_heir ${effTag}` : 'kill_heir';
                items.push({
                    cmd,
                    desc: `令 ${effTagLabel} 的现任继承人暴毙`,
                    isPrimary: items.length === 0
                });
            } else if (/(?:杀|送走|暴毙).*(?:君主|国王|皇帝|苏丹)/.test(q)) {
                const cmd = effTag ? `die ${effTag}` : 'die';
                items.push({
                    cmd,
                    desc: `令 ${effTagLabel} 的现任君主暴毙`,
                    isPrimary: items.length === 0
                });
            }
            if (effProv && /(?:贸易中心|升港|商港|几级港|\d级港)/.test(q)) {
                const lvM = q.match(/([0-3])\s*级/);
                const lv = /移除|删除|0级/.test(q) ? '0' : (lvM ? lvM[1] : '3');
                items.push({
                    cmd: `center_of_trade ${lv} ${effProv}`,
                    desc: `将 ${effProvLabel} 设为 ${lv} 级贸易中心`,
                    isPrimary: items.length === 0,
                    setProv: prov ? prov.id : ''
                });
            }
            if (effProv && /(?:割地|割|占领)/.test(q) && !/战争/.test(q)) {
                items.push({
                    cmd: `own_core ${effProv}`,
                    desc: `获得 ${effProvLabel} 并立刻加核`,
                    isPrimary: items.length === 0,
                    setProv: prov ? prov.id : ''
                });
            }
            if (effProv && /同化/.test(q)) {
                items.push({
                    cmd: `assimilate ${effProv}`,
                    desc: `完全同化 ${effProvLabel}（文化 + 宗教 + 核心）`,
                    isPrimary: items.length === 0,
                    setProv: prov ? prov.id : ''
                });
            }
            if (effProv && /洗文化|转文化|改文化/.test(q)) {
                items.push({
                    cmd: `culture ${effProv}`,
                    desc: `将 ${effProvLabel} 转为本国主流文化`,
                    isPrimary: items.length === 0,
                    setProv: prov ? prov.id : ''
                });
            }
            if (effProv && /(?:降自治|清自治|自治度)/.test(q)) {
                const v = numInfo ? -Math.abs(Math.round(numInfo.value)) : -100;
                items.push({
                    cmd: `add_local_autonomy ${effProv} ${v}`,
                    desc: `调整 ${effProvLabel} 自治度 (${v})`,
                    isPrimary: items.length === 0,
                    setProv: prov ? prov.id : ''
                });
            }
            if (effProv && /(?:加繁荣|满繁荣|繁荣度)/.test(q)) {
                const v = numInfo ? Math.round(numInfo.value) : 100;
                items.push({
                    cmd: `add_prosperity ${effProv} ${v}`,
                    desc: `增加 ${effProvLabel} 直属州繁荣度 (+${v})`,
                    isPrimary: items.length === 0,
                    setProv: prov ? prov.id : ''
                });
            }
            if (effProv && /(?:清荒废|降荒废|荒废度)/.test(q)) {
                items.push({
                    cmd: `add_devastation ${effProv} -100`,
                    desc: `清空 ${effProvLabel} 荒废度`,
                    isPrimary: items.length === 0,
                    setProv: prov ? prov.id : ''
                });
            }
            if (/(?:思潮|接纳)/.test(q) || NLP_INSTITUTIONS.some(([kw]) => lower.includes(kw) && /刷|接纳|给/.test(q))) {
                const inst = NLP_INSTITUTIONS.find(([kw]) => lower.includes(kw));
                if (effProv) {
                    const cmd = inst ? `embrace ${effProv} ${inst[1]}` : `embrace ${effProv}`;
                    items.push({
                        cmd,
                        desc: `使 ${effProvLabel} 接纳${inst?inst[2]:'全部思潮'}`,
                        isPrimary: items.length === 0,
                        setProv: prov ? prov.id : ''
                    });
                }
            }
            if (/转教|转信|改教|转成|转为|转/.test(q)) {
                const rel = NLP_RELIGIONS.find((r) => r.kws.some((k) => lower.includes(k)));
                if (rel) {
                    const tgt = prov ? prov.id : (country ? country.tag : (globalLinkEnabled ? (globalProv || globalTag) : ''));
                    const cmd = tgt ? `change_religion ${tgt} ${rel.cmd}` : `change_religion ${rel.cmd}`;
                    const tgtDesc = tgt ? formatTargetLabel(tgt, /^\d+$/.test(tgt)) : '本国国教';
                    items.push({
                        cmd,
                        desc: `将 ${tgtDesc} 转为「${rel.name}」`,
                        isPrimary: items.length === 0
                    });
                }
            }
            if (/(?:继承人|配偶|皇后|王后|君主|特质|永生|不死)/.test(q)) {
                const matchedTrait = NLP_TRAITS.find((t) => t.kws.some((k) => lower.includes(k)));
                if (matchedTrait) {
                    const role = /继承人|太子|储君|heir/i.test(q) ? 'heir' : (/配偶|皇后|王后|consort/i.test(q) ? 'consort' : '');
                    const cmd = role ? `add_trait ${matchedTrait.cmd} ${role}` : `add_trait ${matchedTrait.cmd}`;
                    const roleLabel = role === 'heir' ? '继承人' : (role === 'consort' ? '配偶' : '当前君主');
                    items.push({
                        cmd,
                        desc: `为${roleLabel}添加「${matchedTrait.name}」· ${matchedTrait.effect}`,
                        isPrimary: items.length === 0
                    });
                }
            }
            if (/忠诚/.test(q)) {
                const est = NLP_ESTATES.find(([kw]) => lower.includes(kw));
                if (est) {
                    const amt = numInfo ? Math.round(numInfo.value) : 50;
                    items.push({
                        cmd: `add_loyalty ${est[1]} ${amt}`,
                        desc: `${est[0]}阶层忠诚度 ${amt>=0?'+'+amt:amt}`,
                        isPrimary: items.length === 0
                    });
                }
            }
            if (/理念/.test(q) && /解锁|加|添加|开/.test(q)) {
                const idea = NLP_IDEAS.find(([kw]) => lower.includes(kw));
                if (idea) {
                    const cmd = country ? `add_idea_group ${idea[1]} ${country.tag}` : `add_idea_group ${idea[1]}`;
                    items.push({
                        cmd,
                        desc: `解锁「${idea[0]}理念组」${country?' ('+country.cn+')':''}`,
                        isPrimary: items.length === 0
                    });
                }
            }
            if (/(?:6666|神将|极品将领|刷将)/.test(q)) {
                const isNavy = /海军|提督/.test(q);
                items.push({
                    cmd: isNavy ? 'admiral 6 6 6 6' : 'leader 6 6 6 6',
                    desc: isNavy ? '生成 6/6/6/6 极品海军提督' : '生成 6/6/6/6 极品陆军将领',
                    isPrimary: items.length === 0
                });
            }
            if (/(?:跳到|改日期|穿越|日期)/.test(q)) {
                const dm = q.match(/(1[4-8]\d{2})(?:[./年-](\d{1,2})(?:[./月-](\d{1,2}))?)?/);
                if (dm) {
                    const dStr = `${dm[1]}.${dm[2]||'1'}.${dm[3]||'1'}`;
                    items.push({
                        cmd: `date ${dStr}`,
                        desc: `将游戏日期修改为 ${dStr}`,
                        isPrimary: items.length === 0
                    });
                }
            }
            if (/时代/.test(q) && /切|改|跳|进/.test(q)) {
                const ageMap = [
                    ['地理大发现', '0'],
                    ['宗教改革', '1'],
                    ['专制', '2'],
                    ['革命', '3']
                ];
                const foundAge = ageMap.find(([kw]) => lower.includes(kw));
                if (foundAge) {
                    items.push({
                        cmd: `age ${foundAge[1]}`,
                        desc: `切换到「${foundAge[0]}时代」`,
                        isPrimary: items.length === 0
                    });
                }
            }
            if (/(?:满海军传统|海军传统)/.test(q)) {
                const amt = numInfo ? Math.round(numInfo.value) : 100;
                items.push({
                    cmd: `navy_tradition ${amt}`,
                    desc: `增加 ${amt} 海军传统（提升海军士气与封锁效率）`,
                    isPrimary: items.length === 0
                });
            }
            if (/(?:海军配兵|舰队配兵|海军怎么配|配船|重船|桨帆)/.test(q)) {
                items.push({
                    cmd: 'admiral 6 6 6 6',
                    desc: '推荐点左侧「智能配兵 (陆/海)」切至海军模式（Alt+A）· 顺附 6 机动提督指令',
                    isPrimary: items.length === 0
                });
                items.push({
                    cmd: 'sailors 20000',
                    desc: '补充 20,000 水手用于扩建主力舰队'
                });
            }
            const uniq = [];
            const seen = new Set();
            items.forEach((it) => {
                if (!seen.has(it.cmd)) {
                    seen.add(it.cmd);
                    uniq.push(it);
                }
            });
            if (uniq.length === 0 && !queuePack) return null;
            return {
                badge: '✨ 智能意图直出',
                hint: getVisibleCardItems().length === 0 ? '按 Enter 直接复制首条建议' : '按 Shift+Enter 可直接复制首条建议',
                isWarn: false,
                items: uniq.slice(0, 4),
                queuePack
            };
        }

        function renderSmartIntentBar(rawQuery) {
            const parsed = parseNaturalIntent(rawQuery);
            primarySmartAction = null;
            if (!parsed || (!parsed.items.length && !parsed.queuePack)) {
                smartIntentPanel.classList.remove('is-visible', 'is-warn-panel');
                smartIntentPanel.replaceChildren();
                noResult.classList.remove('is-smart-active');
                return;
            }
            smartIntentPanel.classList.toggle('is-warn-panel', Boolean(parsed.isWarn));
            const bCss = 'padding:0.34rem 0.62rem;font-size:12px;';
            const rows = parsed.items.map((it, idx) => {
                const canCopy = !/[<>]/.test(it.cmd);
                let cpBtn = null;
                if (canCopy) {
                    cpBtn = el('button', {
                        type: 'button',
                        cls: 'tool-btn is-accent',
                        css: 'padding:0.34rem 0.72rem;font-size:12px;'
                    }, createIcon('#i-copy'), el('span', {
                        cls: 'btn-text'
                    }, it.isFix ? '复制修正版' : '复制指令'));
                    const doCopy = () => handleCopyButton(it.cmd, cpBtn, it.desc);
                    cpBtn.addEventListener('click', doCopy);
                    if (idx === 0) primarySmartAction = doCopy;
                }
                return el('div', {
                    cls: 'smart-intent-row' + (it.isPrimary || idx === 0 ? ' is-primary' : '') + (it.isFix ? ' is-fix' : '')
                }, el('div', {
                    cls: 'smart-intent-info'
                }, el('code', {
                    cls: 'smart-intent-code'
                }, it.cmd), el('div', {
                    cls: 'smart-intent-desc'
                }, buildRichEffectFrag(it.desc, null)), it.warn && el('div', {
                    cls: 'smart-intent-warn'
                }, it.warn)), el('div', {
                    cls: 'smart-intent-actions'
                }, cpBtn, canCopy && el('button', {
                    type: 'button',
                    cls: 'tool-btn',
                    css: bCss,
                    on: {
                        click: () => addToExecQueue(it.cmd, it.cmd, it.desc)
                    }
                }, '+ 入队列'), it.setTag && it.setTag !== globalTag && el('button', {
                    type: 'button',
                    cls: 'tool-btn is-warn',
                    css: bCss,
                    on: {
                        click: () => selectGlobalTagQuick(it.setTag)
                    }
                }, `设为全局 ${it.setTag}`), it.setProv && it.setProv !== globalProv && el('button', {
                    type: 'button',
                    cls: 'tool-btn is-warn',
                    css: bCss,
                    on: {
                        click: () => selectGlobalProvQuick(it.setProv)
                    }
                }, `设为全局省 ${it.setProv}`)));
            });
            if (parsed.queuePack) {
                rows.push(el('div', {
                    cls: 'smart-intent-row'
                }, el('div', {
                    cls: 'smart-intent-info'
                }, el('div', {
                    cls: 'smart-intent-desc'
                }, `场景连招建议：${parsed.queuePack.steps.map((s)=>s.cmd).join(' → ')}`)), el('button', {
                    type: 'button',
                    cls: 'tool-btn is-orange',
                    css: 'padding:0.36rem 0.78rem;font-size:12px;',
                    on: {
                        click: () => {
                            if (!acceptBatch(parsed.queuePack.steps.length)) return;
                            execQueue = parsed.queuePack.steps.slice(0, MAX_COMBO_STEPS).map((s) => ({
                                ...s,
                                done: false
                            }));
                            execQueueCursor = 0;
                            renderExecQueue();
                            showToast(`已导入 ${execQueue.length} 步队列，按 Alt+Q 或点底部浮条顺次复制`);
                        }
                    }
                }, parsed.queuePack.label)));
            }
            smartIntentPanel.replaceChildren(el('div', {
                cls: 'smart-intent-head'
            }, el('span', {
                cls: 'smart-intent-badge'
            }, parsed.badge), el('span', {
                cls: 'smart-intent-hint'
            }, parsed.hint || '')), el('div', {
                cls: 'smart-intent-list'
            }, rows));
            smartIntentPanel.classList.add('is-visible');
            if (getVisibleCardItems().length === 0) {
                noResult.classList.add('is-smart-active');
                noResultTitle.textContent = '已由上方「智能意图」直接生成可用指令';
                noResultDesc.textContent = '按 Enter 可直接复制首条建议，或点击下方按钮重置回到完整指令表。';
            }
        }
        let lastTriggerEl = null;

        function openModal(id, triggerEl) {
            const target = document.getElementById(id);
            if (!target) return;
            if (typeof closeGlobalDropdowns === 'function') closeGlobalDropdowns();
            if (typeof closeHistory === 'function') closeHistory();
            if (typeof closeToggleGuard === 'function') closeToggleGuard();
            if (appSidebar && appSidebar.classList.contains('is-mobile-open')) {
                appSidebar.classList.remove('is-mobile-open');
                if (sidebarBackdrop) sidebarBackdrop.classList.remove('is-open');
            }
            document.querySelectorAll('.overlay.is-open').forEach((el) => {
                if (el !== target) {
                    if (el.contains(document.activeElement)) document.activeElement.blur();
                    el.classList.remove('is-open');
                    el.setAttribute('aria-hidden', 'true');
                }
            });
            const origin = triggerEl || document.activeElement;
            if (origin && origin !== document.body && !origin.closest?.('.overlay')) lastTriggerEl = origin;
            target.classList.add('is-open');
            target.setAttribute('aria-hidden', 'false');
            syncPageScrollLock();
            requestAnimationFrame(() => {
                if (target.classList.contains('is-open') && !target.contains(document.activeElement)) {
                    if (mqCoarsePointer.matches) {
                        target.tabIndex = -1;
                        safeFocus(target, true);
                        return;
                    }
                    const control = Array.from(target.querySelectorAll('button:enabled,input:enabled,select:enabled,textarea:enabled')).find(n => n.getClientRects().length);
                    control?.focus({
                        preventScroll: true
                    });
                }
            });
        }

        function closeAllModals() {
            if ($('riseModalOverlay').classList.contains('is-open')) flagSlotSubscribers.clear();
            const opened = document.querySelectorAll('.overlay.is-open');
            if (!opened.length) return;
            opened.forEach((el) => {
                if (el.contains(document.activeElement)) document.activeElement.blur();
                el.classList.remove('is-open');
                el.setAttribute('aria-hidden', 'true');
            });
            syncPageScrollLock();
            if (!mqCoarsePointer.matches && lastTriggerEl && lastTriggerEl.isConnected && typeof lastTriggerEl.focus === 'function') {
                try {
                    lastTriggerEl.focus({
                        preventScroll: true
                    });
                } catch (_) {}
            }
            lastTriggerEl = null;
        }
        document.querySelectorAll('[data-close]').forEach((btn) => {
            btn.addEventListener('click', closeAllModals);
        });
        document.querySelectorAll('.overlay').forEach((ov) => {
            ov.addEventListener('click', (e) => {
                if (e.target === ov) closeAllModals();
            });
        });
        const tagListEl = $('tagList'),
            tagSearchInput = $('tagSearchInput'),
            drawerModeTabs = $('drawerModeTabs');
        const drawerModeBtns = Array.from(drawerModeTabs.querySelectorAll('.drawer-mode-btn'));
        const tagDynHint = $('tagDynHint'),
            tagRegionBar = $('tagRegionBar');
        const tagRegionBtns = Array.from(tagRegionBar.querySelectorAll('.tag-region-btn'));
        const provCatBar = $('provCatBar');
        const provCatBtns = Array.from(provCatBar.querySelectorAll('[data-prov-cat]'));
        const tagStatsEl = $('tagStats');
        const TAG_PAGE_SIZE = 100;
        let currentDrawerMode = 'country';
        let currentTagRegion = 'all';
        let currentProvCat = 'all';
        let currentTagLimit = TAG_PAGE_SIZE;
        let currentFilteredTags = COUNTRY_TAGS;
        let currentFilteredProvs = HOT_PROVINCES;

        function scoreTagMatch(c, q) {
            if (c.tagLower === q) return 0;
            if (c.cnLower === q || c.enLower === q) return 1;
            if (c.tagLower.startsWith(q) || c.cnLower.startsWith(q) || c.enLower.startsWith(q)) return 2;
            if (c.cnLower.includes(q) || c.enLower.includes(q) || c.tagLower.includes(q)) return 3;
            if (c.searchStr.includes(q)) return 4;
            if (q.length >= 2 && isSubsequence(q, c.searchStr)) return 5;
            return -1;
        }

        function scoreProvMatch(p, q) {
            if (p.id === q) return 0;
            if (p.cnLower === q || p.enLower === q) return 1;
            if (p.id.startsWith(q) || p.cnLower.startsWith(q) || p.enLower.startsWith(q)) return 2;
            if (p.cnLower.includes(q) || p.enLower.includes(q) || p.note.toLowerCase().includes(q)) return 3;
            if (p.searchStr.includes(q)) return 4;
            if (q.length >= 2 && isSubsequence(q, p.searchStr)) return 5;
            return -1;
        }
        let drawerKbdIdx = -1;

        function syncDrawerKbdHighlight() {
            const rows = tagListEl.querySelectorAll('.tag-item');
            rows.forEach((r, i) => r.classList.toggle('is-kbd-hl', i === drawerKbdIdx));
            if (rows[drawerKbdIdx]) rows[drawerKbdIdx].scrollIntoView({
                block: 'nearest'
            });
        }

        function buildDrawerRow(codeTxt, isProv, cnTxt, metaTxt, b1, b2, b3) {
            const s1 = 'padding:0.26rem 0.48rem;font-size:11.2px;',
                s2 = 'padding:0.26rem 0.46rem;font-size:11.2px;';
            return el('div', {
                cls: 'tag-item'
            }, el('span', {
                cls: isProv ? 'tag-code is-prov-code' : 'tag-code'
            }, codeTxt), el('div', {
                cls: 'tag-info'
            }, el('div', {
                cls: 'tag-cn'
            }, cnTxt), el('div', {
                cls: 'tag-meta'
            }, metaTxt)), el('div', {
                cls: 'tag-btns'
            }, el('button', {
                type: 'button',
                cls: 'tool-btn is-accent',
                css: s1,
                data: b1.data
            }, b1.txt), el('button', {
                type: 'button',
                cls: 'tool-btn is-orange',
                css: s2,
                title: b2.title,
                data: b2.data
            }, b2.txt), el('button', {
                type: 'button',
                cls: 'tool-btn',
                css: s2,
                data: b3.data
            }, b3.txt)));
        }
        const buildTagRow = (c) => buildDrawerRow(c.tag, false, c.cn, `${c.en} · ${c.region}`, {
            txt: '设为目标',
            data: {
                setTag: c.tag
            }
        }, {
            txt: '切国',
            title: `直接复制 tag ${c.tag}`,
            data: {
                switchTag: c.tag
            }
        }, {
            txt: '复制',
            data: {
                copyTag: c.tag
            }
        });
        const buildProvRow = (p) => buildDrawerRow(p.id, true, `${p.cn} (${p.en})`, `${p.catLabel} · ${p.note}`, {
            txt: '设为省份',
            data: {
                setProv: p.id
            }
        }, {
            txt: '割地',
            title: `直接复制 own_core ${p.id}`,
            data: {
                ownProv: p.id
            }
        }, {
            txt: '复制',
            data: {
                copyProv: p.id
            }
        });

        function syncDrawerModeUI() {
            const isProv = currentDrawerMode === 'province';
            drawerModeBtns.forEach((b) => {
                const active = b.dataset.drawerMode === currentDrawerMode;
                b.classList.toggle('active', active);
                b.setAttribute('aria-selected', String(active));
            });
            tagDynHint.style.display = isProv ? 'none' : 'block';
            tagRegionBar.style.display = isProv ? 'none' : 'flex';
            provCatBar.style.display = isProv ? 'flex' : 'none';
            tagSearchInput.placeholder = isProv ? '搜省份名 / 奇观 / 金矿 / 运河 / 数字ID (回车直选首项)' : '搜中文名 / 英文名 / 3位Tag (回车直选首项)';
        }

        function renderDrawerList(query, resetLimit = true) {
            drawerKbdIdx = -1;
            syncDrawerModeUI();
            const q = (query || '').trim().toLowerCase();
            if (currentDrawerMode === 'province') {
                const pool = currentProvCat === 'all' ? HOT_PROVINCES : HOT_PROVINCES.filter((p) => p.cat === currentProvCat);
                if (!q) {
                    currentFilteredProvs = pool;
                } else {
                    const scored = [];
                    for (let i = 0; i < pool.length; i++) {
                        const s = scoreProvMatch(pool[i], q);
                        if (s >= 0) scored.push([s, i, pool[i]]);
                    }
                    scored.sort((a, b) => (a[0] - b[0]) || (a[1] - b[1]));
                    currentFilteredProvs = scored.map((x) => x[2]);
                }
                const total = currentFilteredProvs.length;
                const strong = document.createElement('strong');
                strong.textContent = String(total);
                tagStatsEl.replaceChildren(document.createTextNode('匹配热门省份：'), strong, document.createTextNode(' 个（其余冷门省份可在游戏内 debug_mode 悬停查看）'));
                if (total === 0) {
                    const p = document.createElement('p');
                    p.style.cssText = 'text-align:center;color:var(--text-muted);font-size:13px;padding:1.5rem 0;';
                    p.textContent = '未找到匹配省份，可在游戏中输入 debug_mode 悬停查看任意省份 ID';
                    tagListEl.replaceChildren(p);
                    return;
                }
                const frag = document.createDocumentFragment();
                currentFilteredProvs.forEach((p) => frag.appendChild(buildProvRow(p)));
                tagListEl.replaceChildren(frag);
                return;
            }
            if (resetLimit) currentTagLimit = TAG_PAGE_SIZE;
            const pool = currentTagRegion === 'all' ? COUNTRY_TAGS : (currentTagRegion === 'hot' ? COUNTRY_TAGS.filter((c) => c.isHot) : COUNTRY_TAGS.filter((c) => c.rc === currentTagRegion));
            if (!q) {
                currentFilteredTags = currentTagRegion === 'all' ? [...pool.filter((c) => c.isHot), ...pool.filter((c) => !c.isHot)] : pool;
            } else {
                const scored = [];
                for (let i = 0; i < pool.length; i++) {
                    const s = scoreTagMatch(pool[i], q);
                    if (s >= 0) scored.push([s, pool[i].isHot ? 0 : 1, i, pool[i]]);
                }
                scored.sort((a, b) => (a[0] - b[0]) || (a[1] - b[1]) || (a[2] - b[2]));
                currentFilteredTags = scored.map((x) => x[3]);
            }
            const total = currentFilteredTags.length;
            const shown = Math.min(total, currentTagLimit);
            const strong = document.createElement('strong');
            strong.textContent = String(total);
            tagStatsEl.replaceChildren(document.createTextNode('匹配国家：'), strong, document.createTextNode(total > shown ? ` 个（已展示前 ${shown} 个）` : ' 个'));
            if (total === 0) {
                const p = document.createElement('p');
                p.style.cssText = 'text-align:center;color:var(--text-muted);font-size:13px;padding:1.5rem 0;';
                p.textContent = '未找到匹配国家（动态国家如 C01/D01/K01 可直接在顶部全局 Tag 输入）';
                tagListEl.replaceChildren(p);
                return;
            }
            const frag = document.createDocumentFragment();
            for (let i = 0; i < shown; i++) {
                frag.appendChild(buildTagRow(currentFilteredTags[i]));
            }
            if (total > shown) {
                const moreBtn = document.createElement('button');
                moreBtn.type = 'button';
                moreBtn.className = 'tag-load-more';
                moreBtn.dataset.loadMoreTags = '1';
                moreBtn.textContent = `加载更多（剩余 ${total-shown} 个国家）`;
                frag.appendChild(moreBtn);
            }
            tagListEl.replaceChildren(frag);
        }

        function applyGlobalTag(tagCode) {
            globalTagInput.value = tagCode;
            globalTag = tagCode;
            globalLinkEnabled = true;
            recordRecentTag(tagCode);
            refreshGlobalLinkedPreviews();
            closeAllModals();
            const cn = COUNTRY_TAG_MAP[tagCode] || '';
            showToast(cn ? `全局国家代码已设为 ${cn} (${tagCode})` : `全局国家代码已设为 ${tagCode}`);
        }

        function applyGlobalProv(provId) {
            globalProvInput.value = provId;
            globalProv = provId;
            globalLinkEnabled = true;
            recordRecentProv(provId);
            refreshGlobalLinkedPreviews();
            closeAllModals();
            const cn = PROV_NAME_MAP[provId] || '';
            showToast(cn ? `全局省份已设为 ${cn} (${provId})` : `全局省份 ID 已设为 ${provId}`);
        }
        const openTagDrawerBtn = $('openTagDrawerBtn');
        openTagDrawerBtn.addEventListener('click', () => {
            renderDrawerList(tagSearchInput.value, true);
            openModal('tagDrawerOverlay', openTagDrawerBtn);
            safeFocus(tagSearchInput);
        });
        drawerModeTabs.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-drawer-mode]');
            if (!btn) return;
            const nextMode = btn.dataset.drawerMode;
            if (nextMode === currentDrawerMode) return;
            currentDrawerMode = nextMode;
            tagSearchInput.value = '';
            renderDrawerList('', true);
            tagSearchInput.focus();
        });
        tagRegionBar.addEventListener('click', (e) => {
            const btn = e.target.closest('.tag-region-btn');
            if (!btn) return;
            const next = btn.dataset.region;
            if (next === currentTagRegion) return;
            tagRegionBtns.forEach((b) => b.classList.toggle('active', b === btn));
            currentTagRegion = next;
            renderDrawerList(tagSearchInput.value, true);
        });
        provCatBar.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-prov-cat]');
            if (!btn) return;
            const next = btn.dataset.provCat;
            if (next === currentProvCat) return;
            provCatBtns.forEach((b) => b.classList.toggle('active', b === btn));
            currentProvCat = next;
            renderDrawerList(tagSearchInput.value, true);
        });
        let tagSearchTimer = 0;
        tagSearchInput.addEventListener('input', () => {
            clearTimeout(tagSearchTimer);
            tagSearchTimer = setTimeout(() => {
                tagSearchTimer = 0;
                renderDrawerList(tagSearchInput.value, true);
            }, 80);
        });
        tagSearchInput.addEventListener('keydown', (e) => {
            if (tagSearchTimer && ['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) {
                clearTimeout(tagSearchTimer);
                tagSearchTimer = 0;
                renderDrawerList(tagSearchInput.value, true);
            }
            const rows = tagListEl.querySelectorAll('.tag-item');
            if (e.key === 'ArrowDown' && rows.length > 0) {
                e.preventDefault();
                drawerKbdIdx = (drawerKbdIdx + 1) % rows.length;
                syncDrawerKbdHighlight();
                return;
            }
            if (e.key === 'ArrowUp' && rows.length > 0) {
                e.preventDefault();
                drawerKbdIdx = drawerKbdIdx <= 0 ? rows.length - 1 : drawerKbdIdx - 1;
                syncDrawerKbdHighlight();
                return;
            }
            if (e.key === 'Enter') {
                const pickIdx = drawerKbdIdx >= 0 ? drawerKbdIdx : 0;
                if (currentDrawerMode === 'province' && currentFilteredProvs[pickIdx]) {
                    e.preventDefault();
                    applyGlobalProv(currentFilteredProvs[pickIdx].id);
                } else if (currentDrawerMode === 'country' && currentFilteredTags[pickIdx]) {
                    e.preventDefault();
                    applyGlobalTag(currentFilteredTags[pickIdx].tag);
                }
            }
        });
        tagListEl.addEventListener('click', async (e) => {
            const moreBtn = e.target.closest('[data-load-more-tags]');
            if (moreBtn) {
                currentTagLimit += 200;
                renderDrawerList(tagSearchInput.value, false);
                return;
            }
            const setTagBtn = e.target.closest('[data-set-tag]');
            if (setTagBtn) {
                applyGlobalTag(setTagBtn.dataset.setTag);
                return;
            }
            const switchTagBtn = e.target.closest('[data-switch-tag]');
            if (switchTagBtn) {
                const t = switchTagBtn.dataset.switchTag;
                const cmd = `tag ${t}`;
                try {
                    await copyText(cmd);
                    recordRecentTag(t);
                    pushHistory(cmd, `切换操控国家 · ${formatTargetLabel(t)}`);
                    showToast(`已复制：${cmd}（${COUNTRY_TAG_MAP[t]||t}）`);
                } catch (_) {
                    showToast('复制失败', true);
                }
                return;
            }
            const cpTagBtn = e.target.closest('[data-copy-tag]');
            if (cpTagBtn) {
                try {
                    await copyText(cpTagBtn.dataset.copyTag);
                    const cn = COUNTRY_TAG_MAP[cpTagBtn.dataset.copyTag] || '';
                    showToast(cn ? `已复制国家代码 ${cn} (${cpTagBtn.dataset.copyTag})` : `已复制国家代码 ${cpTagBtn.dataset.copyTag}`);
                } catch (_) {
                    showToast('复制失败', true);
                }
                return;
            }
            const setProvBtn = e.target.closest('[data-set-prov]');
            if (setProvBtn) {
                applyGlobalProv(setProvBtn.dataset.setProv);
                return;
            }
            const ownProvBtn = e.target.closest('[data-own-prov]');
            if (ownProvBtn) {
                const p = ownProvBtn.dataset.ownProv;
                const cmd = `own_core ${p}`;
                try {
                    await copyText(cmd);
                    recordRecentProv(p);
                    pushHistory(cmd, `直接割地并加核 · ${formatTargetLabel(p,true)}`);
                    showToast(`已复制：${cmd}（${PROV_NAME_MAP[p]||p}）`);
                } catch (_) {
                    showToast('复制失败', true);
                }
                return;
            }
            const cpProvBtn = e.target.closest('[data-copy-prov]');
            if (cpProvBtn) {
                try {
                    await copyText(cpProvBtn.dataset.copyProv);
                    const cn = PROV_NAME_MAP[cpProvBtn.dataset.copyProv] || '';
                    showToast(cn ? `已复制省份 ID ${cn} (${cpProvBtn.dataset.copyProv})` : `已复制省份 ID ${cpProvBtn.dataset.copyProv}`);
                } catch (_) {
                    showToast('复制失败', true);
                }
            }
        });
        let activeRiseId = NATION_RISE_PRESETS[0].id;
        let activeRiseRegion = 'all';
        let riseSearchQuery = '';
        const riseStates = new Map();
        const riseSelfTagMap = new Map();
        const openRiseModalBtn = $('openRiseModalBtn'),
            riseModalOverlay = $('riseModalOverlay'),
            riseSearchInput = $('riseSearchInput');
        const riseRegionBar = $('riseRegionBar'),
            riseNationList = $('riseNationList'),
            riseDetailTag = $('riseDetailTag');
        const riseDetailName = $('riseDetailName'),
            riseDetailEra = $('riseDetailEra'),
            riseDetailYear = $('riseDetailYear');
        const riseDetailDesc = $('riseDetailDesc'),
            riseStartBanner = $('riseStartBanner'),
            riseSelfBar = $('riseSelfBar');

        function getRiseSelfTag(preset) {
            if (!preset || !Array.isArray(preset.selfTags) || !preset.selfTags.length) {
                return preset ? preset.mainTag : '';
            }
            const saved = riseSelfTagMap.get(preset.id);
            if (saved && preset.selfTags.includes(saved)) return saved;
            return preset.selfTags[0];
        }

        function resolveRiseCmd(preset, step) {
            const raw = sanitizeArg(step.cmd);
            if (!/\{SELF\}/i.test(raw)) return raw;
            return raw.replace(/\{SELF\}/gi, getRiseSelfTag(preset));
        }
        const riseProgressFill = $('riseProgressFill'),
            riseProgressText = $('riseProgressText'),
            riseStepsEl = $('riseSteps');
        const riseNextLabel = $('riseNextLabel'),
            risePrevBtn = $('risePrevBtn'),
            riseDock = $('riseDock');
        const riseDockTitle = $('riseDockTitle'),
            riseDockCmd = $('riseDockCmd'),
            riseDockBtnText = $('riseDockBtnText');

        function getActiveRise() {
            const found = NATION_RISE_PRESETS.find((r) => r.id === activeRiseId);
            if (found) return found;
            activeRiseId = NATION_RISE_PRESETS[0].id;
            return NATION_RISE_PRESETS[0];
        }

        function getRiseState(preset) {
            if (!riseStates.has(preset.id)) {
                const skipped = new Set();
                preset.steps.forEach((st, i) => {
                    if (st.defaultEnabled === false) skipped.add(i);
                });
                const firstEnabled = preset.steps.findIndex((_, i) => !skipped.has(i));
                riseStates.set(preset.id, {
                    cursor: firstEnabled >= 0 ? firstEnabled : 0,
                    done: new Set(),
                    skipped
                });
            }
            return riseStates.get(preset.id);
        }

        function findNextRiseIndex(preset, st, fromIdx, preferUndone = true) {
            const n = preset.steps.length;
            if (preferUndone) {
                for (let i = Math.max(0, fromIdx); i < n; i++) {
                    if (!st.skipped.has(i) && !st.done.has(i)) return i;
                }
                for (let i = 0; i < Math.min(fromIdx, n); i++) {
                    if (!st.skipped.has(i) && !st.done.has(i)) return i;
                }
            }
            for (let i = Math.max(0, fromIdx); i < n; i++) {
                if (!st.skipped.has(i)) return i;
            }
            return -1;
        }

        function renderRiseDock() {
            if (!riseDock.classList.contains('is-open')) return;
            const preset = getActiveRise();
            const st = getRiseState(preset);
            const enabledTotal = preset.steps.filter((_, i) => !st.skipped.has(i)).length;
            const doneEnabled = preset.steps.filter((_, i) => !st.skipped.has(i) && st.done.has(i)).length;
            riseDockTitle.textContent = `国家崛起 · ${preset.name} (${doneEnabled}/${enabledTotal})`;
            if (enabledTotal === 0) {
                riseDockCmd.textContent = '已跳过全部步骤，请展开重新勾选';
                riseDockBtnText.textContent = '展开';
                return;
            }
            if (doneEnabled >= enabledTotal) {
                riseDockCmd.textContent = `✓ ${preset.name} 崛起指令已全部复制完成`;
                riseDockBtnText.textContent = '重来';
                return;
            }
            const nextIdx = (!st.skipped.has(st.cursor) && !st.done.has(st.cursor) && st.cursor < preset.steps.length) ? st.cursor : findNextRiseIndex(preset, st, st.cursor, true);
            if (nextIdx >= 0) {
                st.cursor = nextIdx;
                riseDockCmd.textContent = `${nextIdx+1}. ${resolveRiseCmd(preset,preset.steps[nextIdx])}`;
                riseDockBtnText.textContent = `复制 #${nextIdx+1}`;
            }
        }
        const RISE_COMMONS_FLAGS = {
            TUR: ["8/8e", "Flag_of_the_Ottoman_Empire_(1844–1922).svg"],
            BYZ: ["f/f2", "Byzantine_imperial_flag,_14th_century.svg"],
            FRA: ["8/82", "Royal_flag_of_France.svg"],
            PRU: ["0/00", "Flag_of_Prussia_(1892-1918,_3-2).svg"],
            HAB: ["7/7a", "Flag_of_the_Habsburg_Monarchy.svg"],
            SPA: ["f/f5", "Flag_of_Cross_of_Burgundy.svg"],
            GBR: ["f/f2", "Flag_of_Great_Britain_(1707–1800).svg"],
            RUS: ["f/f3", "Flag_of_Russia.svg"],
            PLC: ["0/0c", "Chorągiew_królewska_króla_Zygmunta_III_Wazy.svg"],
            SWE: ["4/4c", "Flag_of_Sweden.svg"],
            NED: ["5/5a", "Prinsenvlag.svg"],
            ITA: ["5/58", "Flag_of_the_Kingdom_of_Italy.svg"],
            POR: ["8/8b", "Flag_of_Portugal_1578.svg"],
            PER: ["4/40", "Safavid_Flag.svg"],
            MUG: ["d/d1", "Flag_of_the_Mughal_Empire_(triangular).svg"],
            QNG: ["b/b6", "Flag_of_China_(1889–1912).svg"],
            JAP: ["9/9e", "Flag_of_Japan.svg"],
            KOR: ["6/63", "Flag_of_Korea_(1882–1910).svg"],
            YUA: ["2/2f", "Flag_of_the_Mongol_Empire_3.svg"],
            AZT: ["8/8e", "Bandera_del_Imperio_Azteca.png"],
            DAN: ["9/9c", "Flag_of_Denmark.svg"],
            BOH: ["b/b1", "Flag_of_Bohemia.svg"],
            HUN: ["c/c0", "Flag_of_Hungary_(1301-1382).svg"],
            BUR: ["f/f3", "Flag_of_the_Duchy_of_Burgundy.svg"],
            VEN: ["0/01", "Flag_of_the_Republic_of_Venice.svg"],
            ARA: ["1/18", "Flag_of_Aragon.svg"],
            SCO: ["1/10", "Flag_of_Scotland.svg"],
            SWI: ["f/f3", "Flag_of_Switzerland.svg"],
            BAV: ["2/20", "Flag_of_Bavaria_(lozengy).svg"],
            SAX: ["f/fd", "Flag_of_Saxony.svg"],
            TEU: ["2/2e", "Flag_of_the_Teutonic_Order.svg"],
            SER: ["d/d7", "Flag_of_the_Serbian_Empire.svg"],
            MAM: ["1/1f", "Mameluke_Flag.svg"],
            ETH: ["f/ff", "Flag_of_Ethiopia_(1897–1974).svg"],
            MOR: ["9/99", "Flag_of_Marinid_and_Saadi_Dynasty_(1258-1420)_(1554-1659).svg"],
            MAL: ["1/18", "Flag_of_the_Mali_Empire.svg"],
            ZAN: ["c/c9", "Flag_used_in_the_east_coast_of_Tanzania_according_to_a_Portuguese_1576_map.svg"],
            VIJ: ["3/31", "Flag_of_Vijaynagara.svg"],
            BAH: ["d/d9", "Flag_of_the_State_of_Hyderabad_(18th_century-1900).svg"],
            BNG: ["9/9d", "Bengal_Sultanate_flag.svg"],
            DLH: ["5/52", "Delhi_Sultanate_Flag.svg"],
            MNG: ["6/63", "Flag_of_Ming_Dynasty_(fictitious).svg"],
            AYU: ["f/fc", "Flag_of_Siam_(1855).svg"],
            MAJ: ["b/b5", "Majapahit_fictitious_flag.svg"],
            DAI: ["3/34", "Long_tinh_flag.svg"],
            MLC: ["0/09", "Flag_of_Malacca.svg"],
            KAZ: ["5/5f", "Flag_of_Kazan.svg"],
            INC: ["8/82", "Banner_of_the_Inca_Empire.svg"],
            USA: ["1/19", "Flag_of_the_United_States_(1777–1795).svg"],
            TAU: ["6/63", "Taungoo_Imperial_Flag.svg"]
        };
        const FLAG_ROUTE_ORDER = ['wsrv', 'wp', 'weserv', 'direct'];
        const FLAG_ROUTE_LABELS = {
            auto: '自动优选',
            wsrv: 'wsrv代理',
            wp: 'WP代理',
            weserv: 'weserv代理',
            direct: 'Wiki直连'
        };
        const FLAG_SESSION_KEY = 'eu4_flag_route_v1';
        const FLAG_IDB_NAME = 'eu4_wiki_flags_db_v1';
        const FLAG_IDB_STORE = 'flags';
        const FLAG_MAX_CONCURRENCY = 6;
        const FLAG_ATTEMPT_TIMEOUT_MS = 3400;
        let flagRouteMode = 'auto';
        let preferredFlagRoute = (() => {
            try {
                const v = sessionStorage.getItem(FLAG_SESSION_KEY);
                return FLAG_ROUTE_ORDER.includes(v) ? v : null;
            } catch (_) {
                return null;
            }
        })();
        let flagProbePromise = null;
        let flagIdbPromise = null;
        let flagHydration = null,
            flagEpoch = 0;
        const flagRetryAt = new Map();
        const flagResolvedMap = new Map();
        const flagLoadJobs = new Map();
        const flagSlotSubscribers = new Map();
        const flagQueue = [];
        let flagActiveCount = 0;
        let flagLoadedWikiCount = 0;

        function updateFlagRouteUi() {
            const btn = $('riseFlagRouteBtn'),
                txt = $('riseFlagRouteText');
            if (!btn || !txt) return;
            const total = Object.keys(RISE_COMMONS_FLAGS).length;
            const loaded = flagLoadedWikiCount;
            const activeRoute = flagRouteMode === 'auto' ? preferredFlagRoute : flagRouteMode;
            const isOffline = navigator.onLine === false;
            let routeName;
            if (isOffline) {
                routeName = loaded > 0 ? '离线缓存' : '离线(无图)';
            } else {
                routeName = activeRoute ? (FLAG_ROUTE_LABELS[activeRoute] || activeRoute) : '测速中...';
            }
            txt.textContent = `旗帜: ${routeName}${loaded>0?` (${loaded}/${total})`:''}`;
            btn.classList.toggle('is-ready', loaded > 0);
            btn.classList.toggle('is-offline', isOffline && loaded === 0);
        }

        function openFlagIdb() {
            if (flagIdbPromise) return flagIdbPromise;
            try {
                if (!window.indexedDB) return Promise.resolve(null);
            } catch (_) {
                return Promise.resolve(null);
            }
            flagIdbPromise = new Promise((resolve) => {
                try {
                    const req = indexedDB.open(FLAG_IDB_NAME, 1);
                    req.onupgradeneeded = () => {
                        try {
                            req.result.createObjectStore(FLAG_IDB_STORE);
                        } catch (_) {}
                    };
                    req.onsuccess = () => {
                        const db = req.result;
                        db.onversionchange = () => {
                            db.close();
                            flagIdbPromise = null;
                        };
                        resolve(db);
                    };
                    req.onblocked = () => resolve(null);
                    req.onerror = () => resolve(null);
                } catch (_) {
                    resolve(null);
                }
            });
            return flagIdbPromise;
        }

        function hydrateFlagsFromIdb() {
            if (flagHydration) return flagHydration;
            flagHydration = new Promise(resolve => {
                const timer = setTimeout(resolve, 1200);
                const finish = () => {
                    clearTimeout(timer);
                    resolve();
                };
                openFlagIdb().then(db => {
                    if (!db) {
                        finish();
                        return;
                    }
                    const tx = db.transaction(FLAG_IDB_STORE, 'readonly'),
                        store = tx.objectStore(FLAG_IDB_STORE);
                    tx.onabort = tx.onerror = finish;
                    tx.oncomplete = () => {
                        updateFlagRouteUi();
                        finish();
                    };
                    for (const tag of Object.keys(RISE_COMMONS_FLAGS)) {
                        const req = store.get(tag);
                        req.onsuccess = () => {
                            const val = req.result;
                            if (typeof val !== 'string' || val.length > 28000 || !/^data:image\/(?:png|webp);base64,[a-z0-9+/]+=*$/i.test(val) || flagResolvedMap.has(tag)) return;
                            flagResolvedMap.set(tag, val);
                            flagLoadedWikiCount = flagResolvedMap.size;
                            notifyFlagSubscribers(tag, val);
                        };
                    }
                }).catch(finish);
            });
            return flagHydration;
        }

        function saveFlagToIdb(tag, imgEl) {
            if (!imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight) return;
            try {
                const c = document.createElement('canvas');
                const w = 84,
                    h = Math.max(40, Math.min(72, Math.round(84 * imgEl.naturalHeight / imgEl.naturalWidth)));
                c.width = w;
                c.height = h;
                const ctx = c.getContext('2d');
                if (!ctx) return;
                ctx.drawImage(imgEl, 0, 0, w, h);
                let dataUrl = '';
                try {
                    dataUrl = c.toDataURL('image/webp', 0.86);
                } catch (_) {
                    dataUrl = '';
                }
                if (!dataUrl || !dataUrl.startsWith('data:image/')) dataUrl = c.toDataURL('image/png');
                if (!dataUrl || dataUrl.length > 28000) return;
                flagResolvedMap.set(tag, dataUrl);
                openFlagIdb().then((db) => {
                    if (!db) return;
                    try {
                        const tx = db.transaction(FLAG_IDB_STORE, 'readwrite');
                        tx.objectStore(FLAG_IDB_STORE).put(dataUrl, tag);
                    } catch (_) {}
                });
            } catch (_) {}
        }

        function buildFlagUrlForRoute(route, tag, width = 120) {
            const entry = RISE_COMMONS_FLAGS[tag];
            if (!entry) return null;
            const [hashPath, fileName] = entry;
            const enc = encodeURIComponent(fileName).replace(/%2C/g, ',');
            const isSvg = fileName.toLowerCase().endsWith('.svg');
            const thumbSuffix = isSvg ? `${width}px-${enc}.png` : `${width}px-${enc}`;
            const hostPath = `upload.wikimedia.org/wikipedia/commons/thumb/${hashPath}/${enc}/${thumbSuffix}`;
            const directThumb = `https://${hostPath}`;
            const shard = (tag.charCodeAt(0) + tag.charCodeAt(tag.length - 1)) % 4;
            if (route === 'wsrv') return `https://wsrv.nl/?url=${encodeURIComponent(directThumb)}&w=${width}&output=webp&n=-1`;
            if (route === 'wp') return `https://i${shard}.wp.com/${hostPath}?ssl=1&w=${width}`;
            if (route === 'weserv') return `https://images.weserv.nl/?url=${encodeURIComponent(directThumb)}&w=${width}&output=webp&n=-1`;
            if (route === 'direct') return directThumb;
            if (route === 'wsrv_raw') return `https://wsrv.nl/?url=${encodeURIComponent(`https://upload.wikimedia.org/wikipedia/commons/${hashPath}/${enc}`)}&w=${width}&output=webp&n=-1`;
            if (route === 'direct_raw') return `https://upload.wikimedia.org/wikipedia/commons/${hashPath}/${enc}`;
            return null;
        }

        function loadImgAttempt(url, useCors, timeoutMs) {
            return new Promise((resolve, reject) => {
                const img = new Image();
                img.decoding = 'async';
                img.referrerPolicy = 'no-referrer';
                if (useCors) img.crossOrigin = 'anonymous';
                let settled = false;
                const done = (ok) => {
                    if (settled) return;
                    settled = true;
                    clearTimeout(timer);
                    img.onload = null;
                    img.onerror = null;
                    if (ok && img.naturalWidth > 0) {
                        resolve({
                            url,
                            img,
                            cors: useCors
                        });
                    } else {
                        try {
                            img.src = '';
                        } catch (_) {}
                        reject(new Error('fail'));
                    }
                };
                const timer = setTimeout(() => done(false), timeoutMs);
                img.onload = () => done(true);
                img.onerror = () => done(false);
                img.src = url;
            });
        }

        function probeBestFlagRoute(force = false) {
            if (navigator.onLine === false) return Promise.resolve(null);
            if (flagRouteMode !== 'auto') return Promise.resolve(flagRouteMode);
            if (!force && preferredFlagRoute) return Promise.resolve(preferredFlagRoute);
            if (!force && flagProbePromise) return flagProbePromise;
            flagProbePromise = new Promise((resolve) => {
                const epoch = flagEpoch;
                let settled = false,
                    pending = FLAG_ROUTE_ORDER.length;
                const finish = (winner) => {
                    if (settled) return;
                    settled = true;
                    if (epoch !== flagEpoch) {
                        resolve(null);
                        return;
                    }
                    if (winner) {
                        preferredFlagRoute = winner;
                        try {
                            sessionStorage.setItem(FLAG_SESSION_KEY, winner);
                        } catch (_) {}
                    }
                    updateFlagRouteUi();
                    resolve(winner);
                };
                FLAG_ROUTE_ORDER.forEach((route) => {
                    const testUrl = buildFlagUrlForRoute(route, 'JAP', 40);
                    if (!testUrl) {
                        pending -= 1;
                        if (pending <= 0) finish(null);
                        return;
                    }
                    loadImgAttempt(testUrl, true, 2600).catch(() => loadImgAttempt(testUrl, false, 1800)).then(() => finish(route)).catch(() => {
                        pending -= 1;
                        if (pending <= 0) finish(null);
                    });
                });
            });
            return flagProbePromise;
        }

        function getRouteCascadeForTag() {
            if (flagRouteMode !== 'auto') {
                const rest = FLAG_ROUTE_ORDER.filter((r) => r !== flagRouteMode);
                return [flagRouteMode, ...rest, 'wsrv_raw', 'direct_raw'];
            }
            if (preferredFlagRoute) {
                const rest = FLAG_ROUTE_ORDER.filter((r) => r !== preferredFlagRoute);
                return [preferredFlagRoute, ...rest, 'wsrv_raw', 'direct_raw'];
            }
            return [...FLAG_ROUTE_ORDER, 'wsrv_raw', 'direct_raw'];
        }

        function applyWikiFlagToSlot(slot, tag, src) {
            const {
                container,
                clsName,
                replaceText
            } = slot;
            if (!container || !container.isConnected || container.dataset.flagTag !== tag) return false;
            const img = document.createElement('img');
            img.className = clsName;
            img.alt = tag;
            img.decoding = 'async';
            img.referrerPolicy = 'no-referrer';
            img.onerror = () => {
                img.onerror = null;
                if (replaceText) {
                    container.classList.remove('has-flag');
                    container.replaceChildren(document.createTextNode(tag));
                } else {
                    img.remove();
                }
            };
            img.src = src;
            if (replaceText) {
                container.classList.add('has-flag');
                container.replaceChildren(img);
            } else {
                const prev = container.querySelector(`.${clsName}`);
                if (prev) prev.remove();
                container.prepend(img);
            }
            return true;
        }

        function notifyFlagSubscribers(tag, src) {
            const subs = flagSlotSubscribers.get(tag);
            if (!subs) return;
            subs.forEach((slot) => {
                applyWikiFlagToSlot(slot, tag, src);
            });
            flagSlotSubscribers.delete(tag);
        }
        async function fetchWikiFlagTask(tag, epoch) {
            if (flagResolvedMap.has(tag)) return flagResolvedMap.get(tag);
            if (navigator.onLine === false) return null;
            await probeBestFlagRoute(false);
            const cascade = getRouteCascadeForTag();
            for (let i = 0; i < cascade.length; i++) {
                if (epoch !== flagEpoch || !flagSlotSubscribers.has(tag) || flagResolvedMap.has(tag)) return null;
                const route = cascade[i];
                const url = buildFlagUrlForRoute(route, tag, 120);
                if (!url) continue;
                try {
                    const res = await loadImgAttempt(url, true, FLAG_ATTEMPT_TIMEOUT_MS);
                    if (epoch !== flagEpoch || flagResolvedMap.has(tag)) return null;
                    flagResolvedMap.set(tag, res.url);
                    flagLoadedWikiCount = flagResolvedMap.size;
                    if (flagRouteMode === 'auto' && FLAG_ROUTE_ORDER.includes(route) && !preferredFlagRoute) {
                        preferredFlagRoute = route;
                        try {
                            sessionStorage.setItem(FLAG_SESSION_KEY, route);
                        } catch (_) {}
                    }
                    saveFlagToIdb(tag, res.img);
                    notifyFlagSubscribers(tag, flagResolvedMap.get(tag) || res.url);
                    updateFlagRouteUi();
                    return flagResolvedMap.get(tag) || res.url;
                } catch (_) {
                    if (epoch !== flagEpoch || !flagSlotSubscribers.has(tag)) return null;
                    if (i < 2) {
                        try {
                            const res2 = await loadImgAttempt(url, false, 2400);
                            if (epoch !== flagEpoch || flagResolvedMap.has(tag)) return null;
                            flagResolvedMap.set(tag, res2.url);
                            flagLoadedWikiCount = flagResolvedMap.size;
                            notifyFlagSubscribers(tag, res2.url);
                            updateFlagRouteUi();
                            return res2.url;
                        } catch (__) {}
                    }
                }
            }
            return null;
        }

        function pumpFlagQueue() {
            while (flagActiveCount < FLAG_MAX_CONCURRENCY && flagQueue.length) {
                const {
                    tag
                } = flagQueue.shift(), epoch = flagEpoch;
                if (flagResolvedMap.has(tag) || !flagSlotSubscribers.has(tag)) {
                    flagLoadJobs.delete(tag);
                    continue;
                }
                flagActiveCount++;
                fetchWikiFlagTask(tag, epoch).catch(() => null).finally(() => {
                    flagActiveCount--;
                    if (epoch === flagEpoch) {
                        flagLoadJobs.delete(tag);
                        if (!flagResolvedMap.has(tag) && flagSlotSubscribers.has(tag)) flagRetryAt.set(tag, Date.now() + 30000);
                    }
                    pumpFlagQueue();
                });
            }
        }

        function enqueueWikiFlag(tag, priority = false) {
            if (!tag || !RISE_COMMONS_FLAGS[tag] || flagResolvedMap.has(tag)) return;
            if (navigator.onLine === false || flagRetryAt.get(tag) > Date.now()) return;
            if (flagLoadJobs.has(tag)) {
                if (priority) {
                    const idx = flagQueue.findIndex((q) => q.tag === tag);
                    if (idx > 0) {
                        const [item] = flagQueue.splice(idx, 1);
                        flagQueue.unshift(item);
                    }
                }
                return;
            }
            flagLoadJobs.set(tag, true);
            if (priority) flagQueue.unshift({
                tag
            });
            else flagQueue.push({
                tag
            });
            pumpFlagQueue();
        }

        function mountRiseFlag(container, tag, clsName, replaceText) {
            if (!container || !RISE_COMMONS_FLAGS[tag]) return;
            container.dataset.flagTag = tag;
            const cached = flagResolvedMap.get(tag);
            const slot = {
                container,
                clsName,
                replaceText
            };
            if (cached) {
                const img = document.createElement('img');
                img.className = clsName;
                img.alt = tag;
                img.decoding = 'async';
                img.referrerPolicy = 'no-referrer';
                img.onerror = () => {
                    img.onerror = null;
                    if (replaceText) {
                        container.classList.remove('has-flag');
                        container.replaceChildren(document.createTextNode(tag));
                    } else {
                        img.remove();
                    }
                };
                img.src = cached;
                if (replaceText) {
                    container.classList.add('has-flag');
                    container.replaceChildren(img);
                } else {
                    container.prepend(img);
                }
                return;
            }
            if (!flagSlotSubscribers.has(tag)) flagSlotSubscribers.set(tag, new Set());
            flagSlotSubscribers.get(tag).add(slot);
            const isDetail = !replaceText;
            hydrateFlagsFromIdb().then(() => {
                if (!container.isConnected || !flagSlotSubscribers.get(tag)?.has(slot)) return;
                if (flagResolvedMap.has(tag)) {
                    applyWikiFlagToSlot(slot, tag, flagResolvedMap.get(tag));
                } else {
                    enqueueWikiFlag(tag, isDetail);
                }
            });
        }

        function cycleFlagRouteMode() {
            const cycle = ['auto', 'wsrv', 'wp', 'weserv', 'direct'];
            const nextIdx = (cycle.indexOf(flagRouteMode) + 1) % cycle.length;
            flagRouteMode = cycle[nextIdx];
            flagEpoch++;
            flagRetryAt.clear();
            flagProbePromise = null;
            flagQueue.length = 0;
            flagLoadJobs.clear();
            for (const [k, v] of Array.from(flagResolvedMap.entries())) {
                if (typeof v === 'string' && !v.startsWith('data:image/')) flagResolvedMap.delete(k);
            }
            flagLoadedWikiCount = flagResolvedMap.size;
            if (flagRouteMode === 'auto') {
                preferredFlagRoute = null;
                flagProbePromise = null;
                try {
                    sessionStorage.removeItem(FLAG_SESSION_KEY);
                } catch (_) {}
                probeBestFlagRoute(true).then((winner) => {
                    updateFlagRouteUi();
                    showToast(winner ? `旗帜线路重测完成：已优选「${FLAG_ROUTE_LABELS[winner]}」` : '当前网络暂无法访问 Wiki 及代理，将仅显示国家代码');
                });
            } else {
                showToast(`旗帜线路已切换为：${FLAG_ROUTE_LABELS[flagRouteMode]}`);
            }
            updateFlagRouteUi();
            renderNationRise();
        }
        window.addEventListener('online', () => {
            flagRetryAt.clear();
            if (riseModalOverlay.classList.contains('is-open')) renderNationRise();
        });

        function renderNationRise(scrollCurrentIntoView = false) {
            flagSlotSubscribers.clear();
            const preset = getActiveRise(),
                st = getRiseState(preset);
            riseRegionBar.querySelectorAll('.rise-region-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.riseRegion === activeRiseRegion));
            const filtered = getFilteredRiseNations();
            if (!filtered.length) {
                riseNationList.replaceChildren(el('p', {
                    css: 'margin:0.8rem 0;font-size:12px;color:var(--text-muted);text-align:center;'
                }, '未找到匹配的国家，请清空搜索词'));
            } else {
                riseNationList.replaceChildren(...filtered.map((r) => {
                    const rst = getRiseState(r);
                    const enCnt = r.steps.filter((_, i) => !rst.skipped.has(i)).length;
                    const dnCnt = r.steps.filter((_, i) => !rst.skipped.has(i) && rst.done.has(i)).length;
                    const isComp = enCnt > 0 && dnCnt >= enCnt;
                    const tagPill = el('span', {
                        cls: 'rise-tag-pill',
                        title: r.mainTag
                    }, r.mainTag);
                    mountRiseFlag(tagPill, r.mainTag, 'rise-flag-img', true);
                    return el('button', {
                        type: 'button',
                        cls: 'rise-nation-btn' + (r.id === preset.id ? ' is-active' : ''),
                        data: {
                            riseId: r.id
                        },
                        role: 'option',
                        'aria-selected': String(r.id === preset.id)
                    }, tagPill, el('div', {
                        cls: 'rise-nation-meta'
                    }, el('div', {
                        cls: 'rise-nation-name'
                    }, r.name), el('div', {
                        cls: 'rise-nation-sub'
                    }, el('span', {
                        cls: 'rise-nation-year-tag' + (r.startStrict ? ' is-strict' : '')
                    }, r.startWindow ? `${r.startYear} · ${r.startWindow}` : (r.startYear || r.era)))), el('span', {
                        cls: 'rise-nation-prog' + (isComp ? ' is-complete' : '')
                    }, isComp ? '✓' : `${dnCnt}/${enCnt}`));
                }));
            }
            riseDetailTag.replaceChildren(document.createTextNode(preset.mainTag));
            mountRiseFlag(riseDetailTag, preset.mainTag, 'rise-detail-flag', false);
            riseDetailName.textContent = preset.name;
            riseDetailEra.textContent = preset.era;
            if (riseDetailYear) {
                riseDetailYear.textContent = `${preset.startStrict?'必选/限期 ':'推荐 '}${preset.startYear||'1444.11.11'}${preset.startWindow?`（${preset.startWindow}）`:''}`;
                riseDetailYear.classList.toggle('is-strict', Boolean(preset.startStrict));
            }
            riseDetailDesc.textContent = preset.desc;
            if (riseStartBanner) {
                riseStartBanner.classList.toggle('is-strict', Boolean(preset.startStrict));
                let pBtn = null;
                if (preset.prepCmd && preset.prepCmd.cmd) {
                    pBtn = el('button', {
                        type: 'button',
                        cls: 'rise-prep-btn',
                        title: `1444 开局行政 3 级时先复制执行 ${preset.prepCmd.cmd}，再点理念指令`
                    }, createIcon('#i-copy'), el('span', {
                        cls: 'btn-text'
                    }, preset.prepCmd.label));
                    pBtn.addEventListener('click', () => handleCopyButton(preset.prepCmd.cmd, pBtn, `${preset.name} · ${preset.prepCmd.label}`));
                }
                riseStartBanner.replaceChildren(el('span', {
                    cls: 'rise-start-text'
                }, el('strong', null, `开局建议（${preset.startYear||'1444.11.11'} · ${preset.startWindow||'标准开局'}）：`), preset.startTip || ''), ...[pBtn].filter(Boolean));
            }
            if (Array.isArray(preset.selfTags) && preset.selfTags.length > 1) {
                const curSelf = getRiseSelfTag(preset);
                riseSelfBar.replaceChildren(el('span', null, '当前操控阶段 Tag：'), ...preset.selfTags.map((tg) => el('button', {
                    type: 'button',
                    cls: 'rise-self-btn' + (tg === curSelf ? ' is-active' : ''),
                    data: {
                        riseSelfTag: tg
                    }
                }, `${COUNTRY_TAG_MAP[tg]||tg} (${tg})`)));
                riseSelfBar.classList.add('is-visible');
            } else {
                riseSelfBar.classList.remove('is-visible');
                riseSelfBar.replaceChildren();
            }
            const total = preset.steps.length;
            const enabledCount = preset.steps.filter((_, i) => !st.skipped.has(i)).length;
            const doneCount = preset.steps.filter((_, i) => !st.skipped.has(i) && st.done.has(i)).length;
            const skippedCount = total - enabledCount;
            riseProgressFill.style.width = `${enabledCount>0?Math.round((doneCount/enabledCount)*100):0}%`;
            riseProgressText.textContent = skippedCount > 0 ? `已完成 ${doneCount} / ${enabledCount}（跳过 ${skippedCount}）` : `已完成 ${doneCount} / ${enabledCount}`;
            if (enabledCount > 0 && (st.cursor < 0 || st.cursor >= total || st.skipped.has(st.cursor))) {
                const nextIdx = findNextRiseIndex(preset, st, 0, true);
                if (nextIdx >= 0) st.cursor = nextIdx;
            }
            let currentRowEl = null;
            riseStepsEl.replaceChildren(...preset.steps.map((step, idx) => {
                const isSkipped = st.skipped.has(idx),
                    isDone = !isSkipped && st.done.has(idx);
                const isCurrent = !isSkipped && idx === st.cursor && doneCount < enabledCount;
                const resolvedCmd = resolveRiseCmd(preset, step);
                const isTime = step.req && /1450|行政|1\.31/.test(step.req);
                const isOpt = step.req && /可选/.test(step.req) && !/DLC|1450/.test(step.req);
                const row = el('div', {
                    cls: 'combo-step' + (isSkipped ? ' is-skipped' : '') + (isDone ? ' is-done' : '') + (isCurrent ? ' is-current' : ''),
                    data: {
                        riseStepIdx: String(idx)
                    }
                }, el('input', {
                    type: 'checkbox',
                    cls: 'combo-step-check',
                    checked: !isSkipped,
                    title: isSkipped ? '勾选以启用此步骤' : '取消勾选可跳过此步骤',
                    'aria-label': `启用第 ${idx+1} 步`,
                    data: {
                        riseToggleStep: String(idx)
                    }
                }), el('div', {
                    cls: 'combo-step-body'
                }, el('div', {
                    cls: 'combo-step-head'
                }, el('span', {
                    cls: 'combo-step-num'
                }, isDone ? '✓' : `#${idx+1}`), el('code', {
                    cls: 'combo-step-cmd'
                }, resolvedCmd), step.req && el('span', {
                    cls: 'rise-req-badge' + (isTime ? ' is-time' : (isOpt ? ' is-opt' : ''))
                }, step.req)), el('div', {
                    cls: 'combo-step-note'
                }, buildRichEffectFrag(step.note || resolveCommandNote(resolvedCmd), null))), el('div', {
                    cls: 'combo-step-actions'
                }, isDone && el('span', {
                    cls: 'combo-step-done-badge'
                }, '已复制'), el('button', {
                    type: 'button',
                    cls: 'event-copy-btn',
                    title: '单步复制此条崛起指令',
                    'aria-label': `复制 ${resolvedCmd}`,
                    data: {
                        riseSingleCopy: String(idx)
                    }
                }, createIcon('#i-copy'))));
                if (isCurrent) currentRowEl = row;
                return row;
            }));
            if (scrollCurrentIntoView && currentRowEl) currentRowEl.scrollIntoView({
                block: 'nearest',
                behavior: 'smooth'
            });
            if (enabledCount === 0) riseNextLabel.textContent = '请先勾选步骤';
            else if (doneCount >= enabledCount) riseNextLabel.textContent = '全部完成 · 再来一轮';
            else {
                const nextIdx = (!st.skipped.has(st.cursor) && !st.done.has(st.cursor)) ? st.cursor : findNextRiseIndex(preset, st, st.cursor, true);
                riseNextLabel.textContent = `复制第 ${nextIdx+1} 条`;
            }
            risePrevBtn.disabled = enabledCount === 0;
            renderRiseDock();
            if (typeof onPipSyncHook === 'function') onPipSyncHook();
        }
        async function executeRiseStep(idx, advanceCursor = true, restart = false) {
            const preset = getActiveRise();
            const st = getRiseState(preset);
            const step = preset.steps[idx];
            if (!step || st.copying) return;
            const cmdText = resolveRiseCmd(preset, step);
            st.copying = true;
            try {
                await copyText(cmdText);
                pushHistory(cmdText, `${preset.name} · ${step.note||resolveCommandNote(cmdText)}`);
                if (restart) st.done.clear();
                st.skipped.delete(idx);
                st.done.add(idx);
                if (advanceCursor) {
                    const next = findNextRiseIndex(preset, st, idx + 1, true);
                    st.cursor = next >= 0 ? next : idx;
                } else {
                    st.cursor = idx;
                }
                const enabledTotal = preset.steps.filter((_, i) => !st.skipped.has(i)).length;
                const doneEnabled = preset.steps.filter((_, i) => !st.skipped.has(i) && st.done.has(i)).length;
                showToast(`已复制 (${doneEnabled}/${enabledTotal})：${cmdText}`);
                renderNationRise(true);
            } catch (_) {
                showToast('复制失败，请检查剪贴板权限', true);
            } finally {
                st.copying = false;
            }
        }
        async function triggerRiseNext() {
            const preset = getActiveRise();
            const st = getRiseState(preset);
            const enabledCount = preset.steps.filter((_, i) => !st.skipped.has(i)).length;
            if (enabledCount === 0) {
                showToast('当前国家所有步骤均已跳过，请先勾选至少 1 步', true);
                return;
            }
            const doneCount = preset.steps.filter((_, i) => !st.skipped.has(i) && st.done.has(i)).length;
            if (st.copying) return;
            const restart = doneCount >= enabledCount;
            const idx = restart ? preset.steps.findIndex((_, i) => !st.skipped.has(i)) : (!st.skipped.has(st.cursor) && !st.done.has(st.cursor) ? st.cursor : findNextRiseIndex(preset, st, st.cursor, true));
            if (idx >= 0) await executeRiseStep(idx, true, restart);
        }

        function openNationRiseModal(preferredId = '', triggerEl = openRiseModalBtn) {
            if (preferredId) {
                activeRiseId = preferredId;
                activeRiseRegion = 'all';
                riseSearchQuery = '';
                riseSearchInput.value = '';
            } else if (globalLinkEnabled && globalTag) {
                const autoHit = NATION_RISE_PRESETS.find((r) => (Array.isArray(r.tags) && r.tags.includes(globalTag)) || (Array.isArray(r.selfTags) && r.selfTags.includes(globalTag)));
                if (autoHit) activeRiseId = autoHit.id;
            }
            const curPreset = getActiveRise();
            if (globalLinkEnabled && globalTag && Array.isArray(curPreset.selfTags) && curPreset.selfTags.includes(globalTag)) {
                riseSelfTagMap.set(curPreset.id, globalTag);
            }
            riseDock.classList.remove('is-open');
            hydrateFlagsFromIdb();
            probeBestFlagRoute(false);
            updateFlagRouteUi();
            renderNationRise();
            openModal('riseModalOverlay', triggerEl);
            const activeItem = riseNationList.querySelector('.rise-nation-btn.is-active');
            if (activeItem) activeItem.scrollIntoView({
                block: 'nearest'
            });
        }
        openRiseModalBtn.addEventListener('click', () => openNationRiseModal('', openRiseModalBtn));

        function getFilteredRiseNations() {
            const q = (riseSearchQuery || '').trim().toLowerCase();
            return NATION_RISE_PRESETS.filter((r) => {
                if (activeRiseRegion !== 'all' && r.region !== activeRiseRegion) return false;
                if (q) {
                    const hay = `${r.name} ${r.mainTag} ${r.era} ${r.startYear||''} ${r.startWindow||''} ${r.startTip||''} ${r.slang||''} ${r.desc}`.toLowerCase();
                    if (!hay.includes(q) && !isSubsequence(q, hay)) return false;
                }
                return true;
            });
        }
        riseRegionBar.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-rise-region]');
            if (!btn) return;
            activeRiseRegion = btn.dataset.riseRegion;
            let hits = getFilteredRiseNations();
            if (hits.length === 0 && riseSearchQuery) {
                riseSearchQuery = '';
                riseSearchInput.value = '';
                hits = getFilteredRiseNations();
            }
            if (hits.length > 0 && !hits.some((r) => r.id === activeRiseId)) {
                activeRiseId = hits[0].id;
            }
            riseStepsEl.scrollTop = 0;
            renderNationRise();
        });
        let riseSearchTimer = 0;
        const commitRiseSearch = () => {
            clearTimeout(riseSearchTimer);
            riseSearchTimer = 0;
            riseSearchQuery = riseSearchInput.value;
            const hits = getFilteredRiseNations();
            if (hits.length > 0 && !hits.some((r) => r.id === activeRiseId)) {
                activeRiseId = hits[0].id;
                riseStepsEl.scrollTop = 0;
            }
            renderNationRise();
        };
        riseSearchInput.addEventListener('input', (e) => {
            clearTimeout(riseSearchTimer);
            if (!e.isComposing) riseSearchTimer = setTimeout(commitRiseSearch, 50);
        });
        riseSearchInput.addEventListener('compositionend', commitRiseSearch);
        riseSearchInput.addEventListener('keydown', (e) => {
            if (riseSearchTimer && ['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) commitRiseSearch();
            const hits = getFilteredRiseNations();
            if (!hits.length) return;
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                const curIdx = Math.max(0, hits.findIndex((r) => r.id === activeRiseId));
                const nextIdx = e.key === 'ArrowDown' ? (curIdx + 1) % hits.length : (curIdx - 1 + hits.length) % hits.length;
                activeRiseId = hits[nextIdx].id;
                riseStepsEl.scrollTop = 0;
                renderNationRise();
                const actEl = riseNationList.querySelector('.rise-nation-btn.is-active');
                if (actEl) actEl.scrollIntoView({
                    block: 'nearest'
                });
            } else if (e.key === 'Enter') {
                e.preventDefault();
                riseSearchInput.blur();
                triggerRiseNext();
            }
        });
        riseSelfBar.addEventListener('click', (e) => {
            const sb = e.target.closest('[data-rise-self-tag]');
            if (!sb) return;
            const preset = getActiveRise();
            riseSelfTagMap.set(preset.id, sb.dataset.riseSelfTag);
            renderNationRise();
        });
        riseNationList.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-rise-id]');
            if (!btn) return;
            activeRiseId = btn.dataset.riseId;
            riseStepsEl.scrollTop = 0;
            renderNationRise();
        });
        riseStepsEl.addEventListener('change', (e) => {
            const chk = e.target.closest('[data-rise-toggle-step]');
            if (!chk) return;
            const idx = Number(chk.dataset.riseToggleStep);
            const preset = getActiveRise();
            const st = getRiseState(preset);
            if (chk.checked) {
                st.skipped.delete(idx);
            } else {
                st.skipped.add(idx);
                st.done.delete(idx);
            }
            renderNationRise();
        });
        riseStepsEl.addEventListener('click', (e) => {
            if (e.target.closest('[data-rise-toggle-step]')) return;
            const single = e.target.closest('[data-rise-single-copy]');
            if (single) {
                executeRiseStep(Number(single.dataset.riseSingleCopy), false);
                return;
            }
            const row = e.target.closest('[data-rise-step-idx]');
            if (row) {
                const idx = Number(row.dataset.riseStepIdx);
                const preset = getActiveRise();
                const st = getRiseState(preset);
                if (st.skipped.has(idx)) {
                    st.skipped.delete(idx);
                    st.cursor = idx;
                    renderNationRise();
                } else {
                    executeRiseStep(idx, true);
                }
            }
        });
        $('riseNextBtn').addEventListener('click', triggerRiseNext);
        risePrevBtn.addEventListener('click', () => {
            const preset = getActiveRise();
            const st = getRiseState(preset);
            const enabledCount = preset.steps.filter((_, i) => !st.skipped.has(i)).length;
            const doneCount = preset.steps.filter((_, i) => !st.skipped.has(i) && st.done.has(i)).length;
            if (enabledCount > 0 && doneCount >= enabledCount && !st.skipped.has(st.cursor) && st.done.has(st.cursor)) {
                st.done.delete(st.cursor);
                renderNationRise(true);
                return;
            }
            for (let i = st.cursor - 1; i >= 0; i--) {
                if (!st.skipped.has(i)) {
                    st.done.delete(i);
                    st.cursor = i;
                    renderNationRise(true);
                    return;
                }
            }
            showToast('已经是第一步了');
        });
        $('riseResetBtn').addEventListener('click', () => {
            const preset = getActiveRise();
            riseStates.delete(preset.id);
            renderNationRise(true);
            showToast(`已重置「${preset.name}」执行进度`);
        });
        $('riseCopyAllBtn').addEventListener('click', async () => {
            const preset = getActiveRise();
            const st = getRiseState(preset);
            const lines = [];
            preset.steps.forEach((step, idx) => {
                if (st.skipped.has(idx)) return;
                const resolved = resolveRiseCmd(preset, step);
                lines.push(`${resolved}  # ${step.note||resolveCommandNote(resolved)}`);
            });
            if (!lines.length) {
                showToast('请至少勾选 1 条指令', true);
                return;
            }
            try {
                await copyText(lines.join('\n'));
                showToast(`已复制「${preset.name}」清单（共 ${lines.length} 条）`);
            } catch (_) {
                showToast('复制失败', true);
            }
        });
        $('riseSendQueueBtn').addEventListener('click', () => {
            const preset = getActiveRise();
            const st = getRiseState(preset);
            const enabledSteps = preset.steps.filter((_, i) => !st.skipped.has(i));
            if (!enabledSteps.length) {
                showToast('请至少勾选 1 条指令再导入队列', true);
                return;
            }
            if (!acceptBatch(enabledSteps.length)) return;
            execQueue = enabledSteps.slice(0, MAX_COMBO_STEPS).map((s) => {
                const resolved = resolveRiseCmd(preset, s);
                return {
                    cmd: resolved,
                    name: preset.name,
                    note: s.note || resolveCommandNote(resolved),
                    done: false
                };
            });
            execQueueCursor = 0;
            closeAllModals();
            renderExecQueue();
            queueDock.classList.add('is-expanded');
            showToast(`已将「${preset.name}」${execQueue.length} 步导入底部临时队列`);
        });
        $('riseSaveCustomBtn').addEventListener('click', () => {
            const preset = getActiveRise();
            const st = getRiseState(preset);
            const steps = preset.steps.filter((_, i) => !st.skipped.has(i)).map((s) => ({
                cmd: resolveRiseCmd(preset, s),
                note: s.note
            }));
            if (!steps.length) {
                showToast('请至少勾选 1 条指令再保存为连招', true);
                return;
            }
            const seed = {
                name: preset.name,
                desc: preset.desc,
                requireTag: false,
                steps
            };
            closeAllModals();
            openComboEditorMode(true, seed, false);
            openModal('comboModalOverlay', openComboModalBtn);
        });
        $('riseMinimizeBtn').addEventListener('click', () => {
            closeAllModals();
            queueDock.classList.remove('is-open', 'is-expanded');
            comboDock.classList.remove('is-open');
            riseDock.classList.add('is-open');
            renderRiseDock();
            showToast('已收起为底部「国家崛起」浮条，点复制或按 Alt+Q 逐条推进');
        });
        $('riseDockExpandBtn').addEventListener('click', () => {
            riseDock.classList.remove('is-open');
            renderNationRise();
            openModal('riseModalOverlay', openRiseModalBtn);
        });
        $('riseDockCloseBtn').addEventListener('click', () => {
            riseDock.classList.remove('is-open');
        });
        $('riseDockCopyBtn').addEventListener('click', () => {
            const preset = getActiveRise();
            const st = getRiseState(preset);
            const enabledCount = preset.steps.filter((_, i) => !st.skipped.has(i)).length;
            if (enabledCount === 0) {
                $('riseDockExpandBtn').click();
                return;
            }
            triggerRiseNext();
        });
        let activeComboId = COMBO_PRESETS[0].id;
        let comboTargetTag = '';
        let editingComboId = null;
        const comboStates = new Map();
        const comboModalOverlay = $('comboModalOverlay'),
            comboViewEl = $('comboView'),
            comboEditorForm = $('comboEditorForm');
        const comboEditorHeading = $('comboEditorHeading'),
            comboTabsEl = $('comboTabs'),
            comboDescEl = $('comboDesc');
        const comboCloneEditBtn = $('comboCloneEditBtn'),
            comboDeleteCustomBtn = $('comboDeleteCustomBtn'),
            comboProgressFill = $('comboProgressFill');
        const comboProgressText = $('comboProgressText'),
            comboTargetRow = $('comboTargetRow'),
            comboTargetInput = $('comboTargetInput');
        const comboTargetBadge = $('comboTargetBadge'),
            comboStepsEl = $('comboSteps'),
            comboNextLabel = $('comboNextLabel');
        const comboPrevBtn = $('comboPrevBtn'),
            comboDock = $('comboDock'),
            comboDockTitle = $('comboDockTitle');
        const comboDockCmd = $('comboDockCmd'),
            comboDockBtnText = $('comboDockBtnText');

        function getAllCombos() {
            return [...customCombos, ...COMBO_PRESETS];
        }

        function getActiveCombo() {
            const all = getAllCombos();
            const found = all.find((c) => c.id === activeComboId);
            if (found) return found;
            activeComboId = all[0].id;
            return all[0];
        }

        function getComboState(preset) {
            if (!comboStates.has(preset.id)) {
                const skipped = new Set();
                preset.steps.forEach((st, i) => {
                    if (st.defaultEnabled === false) skipped.add(i);
                });
                const firstEnabled = preset.steps.findIndex((_, i) => !skipped.has(i));
                comboStates.set(preset.id, {
                    cursor: firstEnabled >= 0 ? firstEnabled : 0,
                    done: new Set(),
                    skipped
                });
            }
            return comboStates.get(preset.id);
        }

        function getEffectiveComboTag() {
            return sanitizeTag(comboTargetTag);
        }

        function resolveStepCommand(step, tagVal) {
            const base = sanitizeArg(step.cmd);
            const hasPlaceholder = /\{TAG\}/i.test(base);
            if (hasPlaceholder) {
                if (!tagVal) return {
                    full: base,
                    appliedTag: '',
                    missingPlaceholder: true
                };
                return {
                    full: base.replace(/\{TAG\}/gi, tagVal),
                    appliedTag: tagVal,
                    missingPlaceholder: false
                };
            }
            if (tagVal && step.taggable) {
                return {
                    full: `${base} ${tagVal}`,
                    appliedTag: tagVal,
                    missingPlaceholder: false
                };
            }
            return {
                full: base,
                appliedTag: '',
                missingPlaceholder: false
            };
        }

        function getStepNote(step, resolvedCmd) {
            if (step.note) {
                const tagVal = getEffectiveComboTag();
                if (tagVal && (step.taggable || /\{TAG\}/i.test(step.cmd))) {
                    return `${step.note} · ${formatTargetLabel(tagVal)}`;
                }
                return step.note;
            }
            return resolveCommandNote(resolvedCmd);
        }

        function findNextEnabledIndex(preset, st, fromIdx, preferUndone = true) {
            const n = preset.steps.length;
            if (preferUndone) {
                for (let i = Math.max(0, fromIdx); i < n; i++) {
                    if (!st.skipped.has(i) && !st.done.has(i)) return i;
                }
                for (let i = 0; i < Math.min(fromIdx, n); i++) {
                    if (!st.skipped.has(i) && !st.done.has(i)) return i;
                }
            }
            for (let i = Math.max(0, fromIdx); i < n; i++) {
                if (!st.skipped.has(i)) return i;
            }
            return -1;
        }

        function renderComboDock() {
            if (!comboDock.classList.contains('is-open')) return;
            const preset = getActiveCombo();
            const st = getComboState(preset);
            const enabledTotal = preset.steps.filter((_, i) => !st.skipped.has(i)).length;
            const doneEnabled = preset.steps.filter((_, i) => !st.skipped.has(i) && st.done.has(i)).length;
            const tagVal = getEffectiveComboTag();
            const tagSuffix = tagVal ? ` [${tagVal}]` : '';
            comboDockTitle.textContent = `${preset.name}${tagSuffix} · ${doneEnabled}/${enabledTotal}`;
            if (enabledTotal === 0) {
                comboDockCmd.textContent = '已跳过全部步骤，请展开重新勾选';
                comboDockBtnText.textContent = '展开';
                return;
            }
            if (doneEnabled >= enabledTotal) {
                comboDockCmd.textContent = '✓ 本套连招已全部复制完成';
                comboDockBtnText.textContent = '重来';
                return;
            }
            const nextIdx = (!st.skipped.has(st.cursor) && !st.done.has(st.cursor) && st.cursor < preset.steps.length) ? st.cursor : findNextEnabledIndex(preset, st, st.cursor, true);
            if (nextIdx >= 0) {
                st.cursor = nextIdx;
                const resolved = resolveStepCommand(preset.steps[nextIdx], tagVal);
                comboDockCmd.textContent = `${nextIdx+1}. ${resolved.full}`;
                comboDockBtnText.textContent = `复制 #${nextIdx+1}`;
            }
        }

        function renderCombo(scrollCurrentIntoView = false) {
            const all = getAllCombos(),
                preset = getActiveCombo(),
                st = getComboState(preset),
                tagVal = getEffectiveComboTag();
            comboTabsEl.replaceChildren(...all.map((p) => el('button', {
                type: 'button',
                cls: 'combo-tab-btn' + (p.id === preset.id ? ' is-active' : '') + (p.isCustomCombo ? ' is-custom-tab' : ''),
                data: {
                    comboId: p.id
                }
            }, p.isCustomCombo ? `★ ${p.name}` : p.name)));
            comboDescEl.textContent = preset.desc || (preset.isCustomCombo ? '自定义连招：点击任意步骤单条复制，或按 Space 顺次推进。' : '');
            comboCloneEditBtn.textContent = preset.isCustomCombo ? '编辑连招' : '基于此套微调';
            comboDeleteCustomBtn.style.display = preset.isCustomCombo ? 'inline-flex' : 'none';
            const total = preset.steps.length;
            const enabledCount = preset.steps.filter((_, i) => !st.skipped.has(i)).length;
            const doneCount = preset.steps.filter((_, i) => !st.skipped.has(i) && st.done.has(i)).length;
            const skippedCount = total - enabledCount;
            comboProgressFill.style.width = `${enabledCount>0?Math.round((doneCount/enabledCount)*100):0}%`;
            comboProgressText.textContent = skippedCount > 0 ? `已完成 ${doneCount} / ${enabledCount}（跳过 ${skippedCount}）` : `已完成 ${doneCount} / ${enabledCount}`;
            const hasAnyTaggable = Boolean(preset.requireTag) || preset.steps.some((s) => s.taggable || /\{TAG\}/i.test(s.cmd));
            comboTargetRow.style.display = hasAnyTaggable ? 'flex' : 'none';
            if (comboTargetInput.value !== tagVal) comboTargetInput.value = tagVal;
            comboTargetInput.classList.toggle('is-required-empty', Boolean(preset.requireTag) && !tagVal);
            comboTargetInput.placeholder = preset.requireTag ? '必填：如 TUR' : '留空=本国';
            if (tagVal) {
                const cn = COUNTRY_TAG_MAP[tagVal] || describeDynamicTag(tagVal);
                comboTargetBadge.textContent = cn ? `当前目标：${cn}` : `当前目标：${tagVal}`;
            } else {
                comboTargetBadge.textContent = preset.requireTag ? '⚠ 请先填写宿敌 Tag（防误伤本国）' : '未指定，默认作用于本国';
            }
            if (enabledCount > 0 && (st.cursor < 0 || st.cursor >= total || st.skipped.has(st.cursor))) {
                const nextIdx = findNextEnabledIndex(preset, st, 0, true);
                if (nextIdx >= 0) st.cursor = nextIdx;
            }
            let currentRowEl = null;
            comboStepsEl.replaceChildren(...preset.steps.map((step, idx) => {
                const isSkipped = st.skipped.has(idx),
                    isDone = !isSkipped && st.done.has(idx);
                const isCurrent = !isSkipped && idx === st.cursor && doneCount < enabledCount;
                const resolved = resolveStepCommand(step, tagVal);
                const hasEndTag = resolved.appliedTag && resolved.full.endsWith(` ${resolved.appliedTag}`);
                const cmdEl = el('code', {
                    cls: 'combo-step-cmd'
                }, hasEndTag ? resolved.full.slice(0, -resolved.appliedTag.length) : resolved.full, hasEndTag && el('span', {
                    cls: 'combo-step-tag-hl'
                }, resolved.appliedTag));
                const row = el('div', {
                    cls: 'combo-step' + (isSkipped ? ' is-skipped' : '') + (isDone ? ' is-done' : '') + (isCurrent ? ' is-current' : ''),
                    data: {
                        stepIdx: String(idx)
                    }
                }, el('input', {
                    type: 'checkbox',
                    cls: 'combo-step-check',
                    checked: !isSkipped,
                    data: {
                        toggleStep: String(idx)
                    },
                    'aria-label': isSkipped ? `启用第 ${idx+1} 步` : `跳过第 ${idx+1} 步`,
                    title: isSkipped ? '勾选以启用该步骤' : '取消勾选以跳过该步骤'
                }), el('div', {
                    cls: 'combo-step-body'
                }, el('div', {
                    cls: 'combo-step-head'
                }, el('span', {
                    cls: 'combo-step-num'
                }, isDone ? '✓' : String(idx + 1)), cmdEl), el('div', {
                    cls: 'combo-step-note'
                }, buildRichEffectFrag(step.note || resolveCommandNote(resolved.full), null))), el('div', {
                    cls: 'combo-step-actions'
                }, isDone && el('span', {
                    cls: 'combo-step-done-badge'
                }, '已复制'), el('button', {
                    type: 'button',
                    cls: 'event-copy-btn',
                    data: {
                        copyStep: String(idx)
                    },
                    title: `单独复制第 ${idx+1} 条`,
                    'aria-label': `复制 ${resolved.full}`
                }, createIcon('#i-copy'))));
                if (isCurrent) currentRowEl = row;
                return row;
            }));
            if (scrollCurrentIntoView && currentRowEl) currentRowEl.scrollIntoView({
                block: 'nearest',
                behavior: 'smooth'
            });
            comboPrevBtn.disabled = enabledCount === 0;
            if (enabledCount === 0) comboNextLabel.textContent = '请至少勾选 1 个步骤';
            else if (doneCount >= enabledCount) comboNextLabel.textContent = '全部完成 · 点击重新从头开始';
            else {
                const nextIdx = (!st.skipped.has(st.cursor) && !st.done.has(st.cursor)) ? st.cursor : findNextEnabledIndex(preset, st, st.cursor, true);
                st.cursor = nextIdx;
                const resolved = resolveStepCommand(preset.steps[nextIdx], tagVal);
                const shortCmd = resolved.full.length > 26 ? `${resolved.full.slice(0,25)}…` : resolved.full;
                comboNextLabel.textContent = `复制第 ${nextIdx+1} 条 (${shortCmd})`;
            }
            renderComboDock();
            if (typeof onPipSyncHook === 'function') onPipSyncHook();
        }
        async function executeComboStep(idx, advanceCursor = true, restart = false) {
            const preset = getActiveCombo();
            const st = getComboState(preset);
            const step = preset.steps[idx];
            if (!step || st.copying) return;
            const tagVal = getEffectiveComboTag();
            const resolved = resolveStepCommand(step, tagVal);
            if ((preset.requireTag || resolved.missingPlaceholder) && !tagVal) {
                if (!comboModalOverlay.classList.contains('is-open')) {
                    openComboEditorMode(false);
                    openModal('comboModalOverlay', openComboModalBtn);
                }
                comboTargetInput.focus();
                showToast('请先填写目标国家 Tag（如 TUR），以免误伤本国', true);
                return;
            }
            st.copying = true;
            try {
                await copyText(resolved.full);
                pushHistory(resolved.full, getStepNote(step, resolved.full));
                if (restart) st.done.clear();
                st.skipped.delete(idx);
                st.done.add(idx);
                if (advanceCursor) {
                    const next = findNextEnabledIndex(preset, st, idx + 1, true);
                    st.cursor = next >= 0 ? next : idx;
                } else {
                    st.cursor = idx;
                }
                const enabledTotal = preset.steps.filter((_, i) => !st.skipped.has(i)).length;
                const doneEnabled = preset.steps.filter((_, i) => !st.skipped.has(i) && st.done.has(i)).length;
                showToast(`已复制 (${doneEnabled}/${enabledTotal})：${resolved.full}`);
                renderCombo(true);
            } catch (_) {
                showToast('复制失败，请检查剪贴板权限', true);
            } finally {
                st.copying = false;
            }
        }
        async function triggerComboNext() {
            const preset = getActiveCombo();
            const st = getComboState(preset);
            const enabledCount = preset.steps.filter((_, i) => !st.skipped.has(i)).length;
            if (enabledCount === 0) {
                showToast('当前套餐所有步骤均已跳过，请先勾选至少 1 步', true);
                return;
            }
            const doneCount = preset.steps.filter((_, i) => !st.skipped.has(i) && st.done.has(i)).length;
            if (st.copying) return;
            const restart = doneCount >= enabledCount;
            const idx = restart ? preset.steps.findIndex((_, i) => !st.skipped.has(i)) : (!st.skipped.has(st.cursor) && !st.done.has(st.cursor) ? st.cursor : findNextEnabledIndex(preset, st, st.cursor, true));
            if (idx >= 0) await executeComboStep(idx, true, restart);
        }

        function openComboEditorMode(showEditor, seedPreset = null, isEditingExisting = false) {
            comboViewEl.classList.toggle('is-hidden', showEditor);
            comboEditorForm.classList.toggle('is-open', showEditor);
            if (!showEditor) {
                editingComboId = null;
                return;
            }
            editingComboId = isEditingExisting && seedPreset ? seedPreset.id : null;
            comboEditorHeading.textContent = isEditingExisting ? `编辑自定义连招：${seedPreset.name}` : (seedPreset ? `基于「${seedPreset.name}」新建连招` : '新建自定义连招');
            $('ceName').value = seedPreset ? (isEditingExisting ? seedPreset.name : `${seedPreset.name} (自定)`.slice(0, 28)) : '';
            $('ceDesc').value = seedPreset ? (seedPreset.desc || '') : '';
            $('ceRequireTag').checked = Boolean(seedPreset && seedPreset.requireTag);
            $('ceSteps').value = seedPreset ? seedPreset.steps.map((s) => (s.note ? `${s.cmd} # ${s.note}` : s.cmd)).join('\n') : '';
            $('ceName').focus();
        }
        const openComboModalBtn = $('openComboModalBtn');
        openComboModalBtn.addEventListener('click', () => {
            if (!comboTargetTag && globalLinkEnabled && globalTag) {
                comboTargetTag = globalTag;
            }
            comboDock.classList.remove('is-open');
            openComboEditorMode(false);
            renderCombo();
            openModal('comboModalOverlay', openComboModalBtn);
        });
        $('comboMinimizeBtn').addEventListener('click', () => {
            closeAllModals();
            queueDock.classList.remove('is-open', 'is-expanded');
            const rdEl = $('riseDock');
            if (rdEl) rdEl.classList.remove('is-open');
            comboDock.classList.add('is-open');
            renderComboDock();
            showToast('已收起为底部连招条，点「复制」或按 Alt+Q 即可连按');
        });
        $('comboDockExpandBtn').addEventListener('click', () => {
            comboDock.classList.remove('is-open');
            openComboEditorMode(false);
            renderCombo();
            openModal('comboModalOverlay', openComboModalBtn);
        });
        $('comboDockCloseBtn').addEventListener('click', () => {
            comboDock.classList.remove('is-open');
        });
        $('comboDockCopyBtn').addEventListener('click', () => {
            const preset = getActiveCombo();
            const st = getComboState(preset);
            const enabledCount = preset.steps.filter((_, i) => !st.skipped.has(i)).length;
            if (enabledCount === 0) {
                $('comboDockExpandBtn').click();
                return;
            }
            triggerComboNext();
        });
        $('comboNewBtn').addEventListener('click', () => openComboEditorMode(true, null, false));
        $('comboEditorCancelBtn').addEventListener('click', () => openComboEditorMode(false));
        $('comboEditorCancelBtn2').addEventListener('click', () => openComboEditorMode(false));
        comboCloneEditBtn.addEventListener('click', () => {
            const preset = getActiveCombo();
            openComboEditorMode(true, preset, Boolean(preset.isCustomCombo));
        });
        comboDeleteCustomBtn.addEventListener('click', () => {
            const preset = getActiveCombo();
            if (!preset.isCustomCombo) return;
            const removedCombo = {
                ...preset,
                steps: preset.steps.map((s) => ({
                    ...s
                }))
            };
            customCombos = customCombos.filter((c) => c.id !== preset.id);
            comboStates.delete(preset.id);
            saveStorage(STORAGE_KEYS.combos, customCombos);
            activeComboId = getAllCombos()[0].id;
            renderCombo();
            showToast(`已删除自定义连招「${preset.name}」`, false, () => {
                customCombos.unshift(removedCombo);
                saveStorage(STORAGE_KEYS.combos, customCombos);
                activeComboId = removedCombo.id;
                renderCombo();
                showToast(`已恢复自定义连招「${removedCombo.name}」`);
            });
        });
        comboEditorForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!editingComboId && customCombos.length >= MAX_CUSTOM_COMBOS) {
                showToast(`自定义连招已达上限 (${MAX_CUSTOM_COMBOS} 套)`, true);
                return;
            }
            const name = sanitizeArg($('ceName').value).slice(0, 28);
            const desc = sanitizeArg($('ceDesc').value).slice(0, 80);
            const requireTag = $('ceRequireTag').checked;
            const rawLines = $('ceSteps').value.split(/\r?\n/);
            const parsedSteps = [];
            for (let i = 0; i < rawLines.length; i++) {
                const line = rawLines[i].trim();
                if (!line || line.startsWith('#')) continue;
                const hashIdx = line.indexOf('#');
                const cmd = sanitizeArg(hashIdx >= 0 ? line.slice(0, hashIdx) : line);
                const note = sanitizeArg(hashIdx >= 0 ? line.slice(hashIdx + 1) : '');
                if (!cmd) continue;
                if (parsedSteps.length >= MAX_COMBO_STEPS) {
                    showToast('连招最多 30 步，请拆分后保存', true);
                    return;
                }
                if (!validCmd(cmd) || note.length > 160) {
                    showToast('第 ' + (i + 1) + ' 行过长，指令最多 256 字符，注释最多 160 字符', true);
                    return;
                }
                parsedSteps.push({
                    cmd,
                    note,
                    taggable: inferStepTaggable(cmd)
                });
            }
            if (!name || parsedSteps.length === 0) {
                showToast('请填写连招名称并输入至少 1 条有效指令', true);
                return;
            }
            const entry = normalizeCustomCombo({
                id: editingComboId || `combo_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,
                name,
                desc,
                requireTag,
                steps: parsedSteps
            }, 0);
            if (!entry) {
                showToast('连招格式无效，请检查输入', true);
                return;
            }
            if (editingComboId) {
                customCombos = customCombos.map((c) => (c.id === editingComboId ? entry : c));
                comboStates.delete(editingComboId);
            } else {
                customCombos.unshift(entry);
            }
            saveStorage(STORAGE_KEYS.combos, customCombos);
            activeComboId = entry.id;
            openComboEditorMode(false);
            renderCombo();
            showToast(`已保存自定义连招「${entry.name}」（共 ${entry.steps.length} 步）`);
        });
        comboTabsEl.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-combo-id]');
            if (!btn) return;
            activeComboId = btn.dataset.comboId;
            renderCombo();
        });
        comboTargetInput.addEventListener('input', () => {
            const clean = sanitizeTag(comboTargetInput.value);
            if (comboTargetInput.value !== clean) comboTargetInput.value = clean;
            comboTargetTag = clean;
            renderCombo();
        });
        $('comboSyncGlobalBtn').addEventListener('click', () => {
            if (!globalTag) {
                showToast('顶部尚未设置全局国家 Tag', true);
                return;
            }
            comboTargetTag = globalTag;
            renderCombo();
            showToast(`已同步全局目标：${formatTargetLabel(globalTag)}`);
        });
        $('comboClearTargetBtn').addEventListener('click', () => {
            comboTargetTag = '';
            renderCombo();
        });
        comboStepsEl.addEventListener('change', (e) => {
            const chk = e.target.closest('[data-toggle-step]');
            if (!chk) return;
            const idx = Number(chk.dataset.toggleStep);
            const preset = getActiveCombo();
            const st = getComboState(preset);
            if (chk.checked) {
                st.skipped.delete(idx);
            } else {
                st.skipped.add(idx);
                st.done.delete(idx);
            }
            renderCombo();
        });
        comboStepsEl.addEventListener('click', async (e) => {
            if (e.target.closest('.combo-step-check')) return;
            const cpBtn = e.target.closest('[data-copy-step]');
            if (cpBtn) {
                await executeComboStep(Number(cpBtn.dataset.copyStep), true);
                return;
            }
            const row = e.target.closest('[data-step-idx]');
            if (!row) return;
            await executeComboStep(Number(row.dataset.stepIdx), true);
        });
        comboPrevBtn.addEventListener('click', () => {
            const preset = getActiveCombo();
            const st = getComboState(preset);
            for (let i = st.cursor - 1; i >= 0; i--) {
                if (!st.skipped.has(i)) {
                    st.cursor = i;
                    st.done.delete(i);
                    renderCombo(true);
                    return;
                }
            }
            showToast('已经在第一条启用步骤了');
        });
        $('comboResetBtn').addEventListener('click', () => {
            const preset = getActiveCombo();
            comboStates.delete(preset.id);
            renderCombo();
            showToast(`已重置「${preset.name}」的进度与勾选状态`);
        });
        $('comboCopyAllBtn').addEventListener('click', async () => {
            const preset = getActiveCombo();
            const st = getComboState(preset);
            const tagVal = getEffectiveComboTag();
            const enabledSteps = preset.steps.filter((_, i) => !st.skipped.has(i));
            if (enabledSteps.length === 0) {
                showToast('没有已勾选的步骤可复制', true);
                return;
            }
            if (!tagVal && (preset.requireTag || enabledSteps.some(s => /\{TAG\}/i.test(s.cmd)))) {
                comboTargetInput.focus();
                showToast('请先填写目标国家 Tag 再复制清单', true);
                return;
            }
            const lines = enabledSteps.map((step) => {
                const resolved = resolveStepCommand(step, tagVal);
                const note = step.note || resolveCommandNote(resolved.full);
                return `${resolved.full}  # ${note}`;
            });
            const text = `# ${preset.name}${tagVal?` (${formatTargetLabel(tagVal)})`:''}\n${lines.join('\n')}`;
            try {
                await copyText(text);
                showToast(`已复制整套清单（${enabledSteps.length} 条；游戏控制台请逐条粘贴）`);
            } catch (_) {
                showToast('复制失败，请检查剪贴板权限', true);
            }
        });
        $('comboNextBtn').addEventListener('click', triggerComboNext);
        const customForm = $('customForm'),
            openCustomModalBtn = $('openCustomModalBtn');
        openCustomModalBtn.addEventListener('click', () => {
            openModal('customModalOverlay', openCustomModalBtn);
            safeFocus($('cName'));
        });
        customForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (customItems.length >= MAX_CUSTOM_ITEMS) {
                showToast(`自定义指令已达上限 (${MAX_CUSTOM_ITEMS} 条)`, true);
                return;
            }
            const entry = normalizeCustomItem({
                id: `custom_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,
                name: $('cName').value,
                cmd: $('cCmd').value,
                effect: $('cEffect').value,
                type: $('cType').value,
                inputType: $('cInputType').value
            }, 0);
            if (!entry) {
                showToast('请完整填写有效内容', true);
                return;
            }
            customItems.unshift(entry);
            saveStorage(STORAGE_KEYS.custom, customItems);
            customForm.reset();
            closeAllModals();
            rebuildGrid();
            showToast(`已添加自定义指令「${entry.name}」`);
        });

        function prepareBackup(data) {
            need(isRecord(data));
            const next = Object.create(null);
            if (own(data, 'favs')) {
                need(Array.isArray(data.favs) && data.favs.length <= MAX_FAV_ITEMS && data.favs.every(validKey));
                next.favs = Array.from(new Set(data.favs));
            }
            if (own(data, 'custom')) next.custom = uniqueRows(data.custom, normalizeCustomItem, MAX_CUSTOM_ITEMS, true);
            if (own(data, 'combos')) next.combos = uniqueRows(data.combos, normalizeCustomCombo, MAX_CUSTOM_COMBOS, true);
            if (own(data, 'usage')) next.usage = safeUsage(data.usage, true);
            if (data.armyCompPref != null) next.armyCompPref = armyPrefs(data.armyCompPref, true);
            if (data.navyCompPref != null) next.navyCompPref = navyPrefs(data.navyCompPref, true);
            if (data.ideaPlanner != null) next.ideaPlanner = plannerPrefs(data.ideaPlanner, true);
            need(Object.keys(next).length > 0);
            return next;
        }

        function snapshotData() {
            return {
                favs: Array.from(favSet),
                custom: customItems,
                combos: customCombos,
                usage: usageStats,
                armyCompPref: snapshotArmy(),
                navyCompPref: snapshotNavy(),
                ideaPlanner: snapshotPlanner()
            };
        }

        function useData(data) {
            if (data.favs) favSet = new Set(data.favs);
            if (data.custom) customItems = data.custom;
            if (data.usage) usageStats = data.usage;
            if (data.combos) {
                customCombos = data.combos;
                for (const id of comboStates.keys())
                    if (SAFE_COMBO_ID_RE.test(id)) comboStates.delete(id);
                openComboEditorMode(false);
            }
            if (data.armyCompPref) applyArmy(data.armyCompPref);
            if (data.navyCompPref) applyNavy(data.navyCompPref);
            if (data.ideaPlanner) applyPlanner(data.ideaPlanner);
            if (data.navyCompPref || data.armyCompPref) switchCompDomain(compDomain, false);
            if (data.custom || data.favs || data.usage) {
                rebuildGrid();
                if (currentSearch) renderSmartIntentBar(searchInput.value);
            }
            if (data.combos) renderCombo();
            renderContextSmartBar();
            if (onPipSyncHook) onPipSyncHook();
        }

        function restoreData(next) {
            const before = snapshotData(),
                applied = [],
                writes = [],
                previous = Object.create(null);
            let updatingUI = false;
            try {
                for (const [name, value] of Object.entries(next)) {
                    const key = STORAGE_KEYS[name],
                        old = localStorage.getItem(key),
                        encoded = JSON.stringify(value);
                    previous[name] = before[name];
                    if (old !== encoded) writes.push({
                        key,
                        old,
                        encoded
                    });
                }
                writes.sort((a, b) => (a.encoded.length - (a.old || '').length) - (b.encoded.length - (b.old || '').length));
                for (const item of writes) {
                    localStorage.setItem(item.key, item.encoded);
                    applied.push(item);
                }
                updatingUI = true;
                useData(next);
                for (const name of Object.keys(next)) unsavedKeys.delete(STORAGE_KEYS[name]);
                return true;
            } catch (_) {
                let restored = true;
                for (const {
                        key,
                        old
                    }
                    of applied.reverse()) {
                    try {
                        if (old === null) localStorage.removeItem(key);
                        else localStorage.setItem(key, old);
                    } catch (_) {
                        restored = false;
                    }
                }
                if (updatingUI) try {
                    useData(previous);
                } catch (_) {
                    restored = false;
                }
                showToast(restored ? '导入未完成，已保留原数据。请检查存储权限及剩余空间' : '恢复原数据未完成，请保留备份并检查浏览器存储', true);
                return false;
            }
        }
        $('exportJsonBtn').addEventListener('click', () => {
            try {
                const payload = {
                    version: 6,
                    exportedAt: new Date().toISOString(),
                    ...snapshotData()
                };
                prepareBackup(payload);
                const blob = new Blob([JSON.stringify(payload, null, 2)], {
                    type: 'application/json;charset=utf-8'
                });
                if (blob.size > MAX_IMPORT_BYTES) {
                    showToast('备份超出 3 MB，请精简后再导出', true);
                    return;
                }
                const url = URL.createObjectURL(blob),
                    a = document.createElement('a');
                a.href = url;
                a.download = 'eu4_console_backup.json';
                document.body.appendChild(a);
                try {
                    a.click();
                } finally {
                    a.remove();
                    setTimeout(() => URL.revokeObjectURL(url), 30000);
                }
                showToast('已生成收藏、自定义指令、连招、使用统计及配兵与理念设置备份');
            } catch (_) {
                showToast('备份生成失败，请检查当前数据和下载权限', true);
            }
        });
        const importFileInput = $('importFileInput'),
            importButton = $('importJsonBtn');
        let importing = false;
        importButton.addEventListener('click', () => {
            if (!importing) importFileInput.click();
        });
        importFileInput.addEventListener('change', async () => {
            const file = importFileInput.files?.[0];
            importFileInput.value = '';
            if (!file || importing) return;
            if (file.size > MAX_IMPORT_BYTES) {
                showToast('导入文件超过 3 MB 上限，未读取', true);
                return;
            }
            importing = true;
            importButton.disabled = true;
            try {
                const data = JSON.parse((await file.text()).replace(/^\uFEFF/, ''));
                const next = prepareBackup(data);
                const old = snapshotData();
                const changes = ['favs', 'custom', 'combos'].filter(k => next[k] && old[k].length && JSON.stringify(old[k]) !== JSON.stringify(next[k]));
                if (changes.length) {
                    const labels = {
                        favs: '收藏',
                        custom: '自定义指令',
                        combos: '连招'
                    };
                    const list = changes.map(k => labels[k] + ' ' + old[k].length + ' → ' + next[k].length).join('、');
                    if (!window.confirm('导入将替换已有数据（' + list + '）。确定继续吗？')) return;
                }
                if (!restoreData(next)) return;
                closeAllModals();
                showToast('备份导入成功，已恢复 ' + Object.keys(next).length + ' 项数据');
            } catch (_) {
                showToast('导入失败，备份格式、条数或字段值无效。原数据未更改', true);
            } finally {
                importing = false;
                importButton.disabled = false;
            }
        });

        function closeHistory() {
            if (!historyPanel.classList.contains('is-open')) return;
            historyPanel.classList.remove('is-open');
            historyFab.setAttribute('aria-expanded', 'false');
        }
        historyFab.addEventListener('click', (e) => {
            e.stopPropagation();
            closeToggleGuard();
            const open = historyPanel.classList.toggle('is-open');
            historyFab.setAttribute('aria-expanded', String(open));
        });
        document.addEventListener('click', (e) => {
            if (historyPanel.classList.contains('is-open') && !historyPanel.contains(e.target) && !historyFab.contains(e.target)) {
                closeHistory();
            }
        });
        $('historyAllToQueueBtn').addEventListener('click', () => {
            if (!copyHistory.length) {
                showToast('当前没有最近复制记录可导入', true);
                return;
            }
            const chronological = [...copyHistory].reverse();
            let added = 0;
            for (let i = 0; i < chronological.length && execQueue.length < MAX_COMBO_STEPS; i++) {
                const entry = chronological[i];
                execQueue.push({
                    cmd: entry.cmd,
                    name: entry.cmd,
                    note: entry.note || resolveCommandNote(entry.cmd),
                    done: false
                });
                added++;
            }
            closeHistory();
            renderExecQueue();
            queueDock.classList.add('is-expanded');
            showToast(`已将 ${added} 条最近记录导入临时队列，可调整顺序或存为连招`);
        });
        const historySearchInput = $('historySearchInput');
        let histSearchTimer = 0;
        if (historySearchInput) {
            historySearchInput.addEventListener('input', (e) => {
                clearTimeout(histSearchTimer);
                if (!e.isComposing) histSearchTimer = setTimeout(() => {
                    historyFilterQuery = historySearchInput.value;
                    renderHistory();
                }, 50);
            });
            historySearchInput.addEventListener('compositionend', () => {
                clearTimeout(histSearchTimer);
                historyFilterQuery = historySearchInput.value;
                renderHistory();
            });
        }
        $('clearHistoryBtn').addEventListener('click', () => {
            if (!copyHistory.length) return;
            const snapshot = copyHistory.map((x) => ({
                ...x
            }));
            copyHistory = [];
            historyFilterQuery = '';
            if (historySearchInput) historySearchInput.value = '';
            saveStorage(STORAGE_KEYS.history, copyHistory);
            renderHistory();
            showToast(`已清空 ${snapshot.length} 条历史复制记录`, false, () => {
                copyHistory = snapshot;
                historyFilterQuery = '';
                if (historySearchInput) historySearchInput.value = '';
                saveStorage(STORAGE_KEYS.history, copyHistory);
                renderHistory();
                showToast('已恢复历史复制记录');
            });
        });
        const WIKI_GUIDES = __D.WIKI_GUIDES;
        const MIL_TECH_SPEC = [[15,0.5,0.25,0.2,0.0,0.8,0.0,0.0,2],[15,0.5,0.35,0.3,0.0,0.8,0.0,0.0,2],[20,0.5,0.35,0.5,0.0,1.0,0.0,0.0,2],[20,0.5,0.35,0.5,0.0,1.0,0.0,0.0,2],[20,0.75,0.35,0.5,0.0,1.0,0.0,0.0,2],[22,0.75,0.35,0.65,0.0,1.2,0.0,0.0,2],[24,1.0,0.55,0.95,0.0,1.2,0.0,0.0,2],[24,1.25,0.55,0.95,0.0,1.2,1.0,0.05,2],[24,1.25,0.8,0.95,0.0,2.0,1.0,0.05,2],[25,1.5,0.8,0.95,0.0,2.0,1.0,0.05,2],[25,1.5,0.8,0.95,0.0,2.0,1.0,0.05,2],[27,1.5,0.8,1.15,0.5,2.0,1.0,0.05,2],[27,1.75,0.8,1.15,0.5,2.0,1.0,0.05,2],[27,1.75,0.8,1.15,0.5,2.0,1.4,0.15,2],[29,1.75,1.1,1.15,0.5,2.0,1.4,0.15,2],[29,2.0,1.1,1.15,0.5,2.0,1.4,0.15,2],[30,2.0,1.1,1.15,0.5,2.0,2.4,0.25,2],[30,2.0,1.1,1.15,0.5,3.0,2.4,0.25,2],[32,2.0,1.1,1.15,0.5,3.0,2.4,0.25,3],[32,2.25,1.1,1.15,0.5,3.0,2.4,0.25,3],[34,2.25,1.6,1.15,0.5,3.0,2.4,0.25,3],[34,2.5,1.6,1.65,0.5,3.0,2.4,0.25,3],[36,2.5,1.6,1.65,1.0,3.0,4.4,0.35,3],[36,2.75,1.6,1.65,1.0,4.0,4.4,0.35,4],[38,3.0,1.6,1.65,1.0,4.0,4.4,0.35,4],[38,3.0,1.6,1.65,1.0,4.0,6.4,0.45,4],[40,3.0,1.6,1.65,1.0,4.0,6.4,0.45,4],[40,3.0,2.1,1.65,1.0,4.0,6.4,0.45,4],[40,3.0,2.1,2.15,1.0,4.0,6.4,0.45,4],[40,3.0,2.1,2.15,1.0,4.0,6.4,0.45,4],[40,3.25,2.1,2.15,1.0,4.0,6.4,0.45,5],[40,3.25,3.1,2.15,1.0,5.0,6.4,0.45,5],[40,3.5,3.1,2.15,1.0,5.0,8.4,0.55,5]];
        const CW_BY_TECH = MIL_TECH_SPEC.map((s) => s[0]);
        const MIL_TECH_MORALE = [2.0,2.0,2.0,2.5,3.0,3.0,3.0,3.0,3.0,3.0,3.0,3.0,3.0,3.0,3.0,4.0,4.0,4.0,4.0,4.0,4.0,4.0,4.0,4.0,4.0,4.0,5.0,5.0,5.0,5.0,6.0,6.0,6.0];
        const MIL_TECH_TYPICAL_SUPPLY = [16,16,18,18,20,22,24,24,26,28,30,30,32,34,34,36,38,40,42,44,46,48,50,52,54,56,60,62,64,66,68,70,72];
        const SPIKE_TECH_SET = new Set([4, 6, 7, 8, 9, 12, 13, 15, 16, 20, 22, 25, 26, 30, 31, 32]);

        // Split odd remainders across two columns without creating troops.
        function marchingPair(inf,cav,art) {
            const a=[0,0,0], b=[0,0,0];
            let side=0;
            [inf,cav,art].forEach((v,k)=>{
                a[k]=Math.floor(v/2)+(side===0?v%2:0);
                b[k]=v-a[k];
                side=(side+v)%2;
            });
            return a.join('/')+' + '+b.join('/');
        }
        function splitBySupply(inf, cav, art, supplyLimit) {
            const total = inf + cav + art;
            const sup = Math.max(10, Math.round(Number(supplyLimit) || 36));
            if (total <= 0) return { parts: 0, perMax: 0, text: '0k', shortText: '0k' };
            if (total <= sup) {
                return {
                    parts: 1,
                    perMax: total,
                    text: `整队推进 (${total}k ≤ 补给 ${sup}k)`,
                    shortText: `整队 (${total}k)`
                };
            }
            const parts = Math.min(4, Math.max(2, Math.ceil(total / sup)));
            const cols = Array.from({ length: parts }, () => [0, 0, 0]);
            let offset = 0;
            [inf, cav, art].forEach((cnt, idx) => {
                const base = Math.floor(cnt / parts);
                const rem = cnt % parts;
                for (let p = 0; p < parts; p++) {
                    cols[(p + offset) % parts][idx] = base + (p < rem ? 1 : 0);
                }
                offset = (offset + rem) % parts;
            });
            const perMax = Math.max(...cols.map((c) => c[0] + c[1] + c[2]));
            const compact = cols.map((c) => c.join('/')).join(' + ');
            return {
                parts,
                perMax,
                text: `拆 ${parts} 队（${compact}，单队 ≤${perMax}k / 补给 ${sup}k）`,
                shortText: `${parts}队：${compact}`
            };
        }
        function evaluateCavRatioHealth(inf, cav, ratioCap) {
            const front = inf + cav;
            if (front <= 0 || cav <= 0) {
                return { startPct: 0, midPct: 0, status: 'ok', safeMaxCav: 0 };
            }
            const startRatio = cav / front;
            // Mid-battle attrition check: center infantry typically absorbs heavier fire/shock losses (~30%) than flanking cavalry (~15%).
            const midInf = inf * 0.70;
            const midCav = cav * 0.85;
            const midRatio = (midInf + midCav) > 0 ? midCav / (midInf + midCav) : 1;
            let status = 'ok';
            if (ratioCap < 1.0) {
                if (startRatio > ratioCap + 1e-9) status = 'over_start';
                else if (midRatio > ratioCap + 1e-9) status = 'risk_mid';
            }
            const safeMaxCav = ratioCap >= 1.0
                ? front
                : Math.floor((0.70 * ratioCap * inf) / (0.85 * (1 - ratioCap)) + 1e-9);
            return {
                startPct: Math.round(startRatio * 100),
                midPct: Math.round(midRatio * 100),
                status,
                safeMaxCav
            };
        }
        function wavesText(count,waves,type) {
            const low=Math.floor(count/waves), extra=count%waves;
            return [[waves-extra,low],[extra,low+1]].filter(([n])=>n).map(([n,v])=>n+' 队 × '+v+type).join(' + ');
        }
        function computeArmyFormula(tech, opts = {}) {
            const t = Math.max(1, Math.min(32, Math.round(Number(tech) || 16)));
            const [cw, tac, infF, infS, cavF, cavS, artF, artS, flank] = MIL_TECH_SPEC[t];
            const morale = MIL_TECH_MORALE[t] || 2.0;
            const mode = opts.mode || 'standard';
            const ratioCap = Math.max(0.5, Math.min(1.0, (Number(opts.ratioPct) || 50) / 100));
            const infCa = Math.max(-0.5, Math.min(2.0, (Number(opts.infCa) || 0) / 100));
            const cavCa = Math.max(-0.5, Math.min(2.0, (Number(opts.cavCa) || 0) / 100));
            const artCa = Math.max(-0.5, Math.min(2.0, (Number(opts.artCa) || 0) / 100));
            const discipline = Math.max(80, Math.min(160, Number(opts.discipline) || 100));
            const discMult = discipline / 100;
            const effTac = tac * discMult;
            const isHorde = Boolean(opts.flatTerrain);
            const terrain = opts.terrain === 'rough' || opts.terrain === 'mountain' ? opts.terrain : 'flat';
            // EU4 Steppe Horde mechanic: +25% shock damage on flat terrain, -25% shock damage on non-flat terrain.
            const shockTerrainMult = isHorde ? (terrain === 'flat' ? 1.25 : 0.75) : 1.0;
            const customSup = Number(opts.supplyLimit) || 0;
            const supplyLimit = customSup >= 10 ? Math.min(120, Math.round(customSup)) : MIL_TECH_TYPICAL_SUPPLY[t];
            const budgetN = opts.troopBudget && Number(opts.troopBudget) >= 4 ? Math.min(500, Math.round(Number(opts.troopBudget))) : 0;

            const infFireD = infF * (1 + infCa) * discMult;
            const infShockD = infS * shockTerrainMult * (1 + infCa) * discMult;
            const cavFireD = cavF * (1 + cavCa) * discMult;
            const cavShockD = cavS * shockTerrainMult * (1 + cavCa) * discMult;
            const artFireD = t >= 7 ? 0.5 * artF * (1 + artCa) * discMult : 0;
            const artShockD = t >= 7 ? 0.5 * artS * shockTerrainMult * (1 + artCa) * discMult : 0;

            const dInf = infFireD + infShockD;
            const dCav = cavFireD + cavShockD;
            const dArtBack = artFireD + artShockD;
            const eta = dInf > 0 ? dCav / dInf : 1;
            const safeRatio = ratioCap >= 1.0 ? 1.0 : (0.70 * ratioCap) / (0.70 * ratioCap + 0.85 * (1 - ratioCap));
            const buffer = cw >= 30 ? 4 : 2;
            const fullFront = cw + buffer;
            const calcCavForFront = (frontSize) => {
                if (frontSize <= 0) return 0;
                const maxSafe = safeRatio >= 1.0 ? frontSize : Math.floor(frontSize * safeRatio + 1e-9);
                if (mode === 'maxdps') {
                    if (dCav <= dInf) return 0;
                    return Math.min(frontSize, maxSafe);
                }
                if (mode === 'budget') {
                    if (ratioCap >= 1.0 && dCav >= dInf) return frontSize;
                    return t <= 6 && dCav > dInf ? Math.min(2, maxSafe) : 0;
                }
                if (ratioCap >= 1.0 && dCav >= dInf) return frontSize;
                if (eta >= 1.35) return Math.min(frontSize, maxSafe);
                if (eta <= 1.0) return 0;
                if (t <= 12) return Math.min(flank * 2, maxSafe);
                if (t <= 15) return Math.min(4, maxSafe);
                return eta >= 1.22 ? Math.min(flank * 2, maxSafe) : 0;
            };
            let fullArt = 0;
            if (t >= 7) {
                if (mode === 'maxdps') fullArt = cw;
                else if (mode === 'budget') fullArt = t <= 12 ? 1 : (t <= 15 ? Math.round(cw * 0.4) : Math.ceil(cw * 0.65));
                else {
                    if (t <= 8) fullArt = Math.min(4, cw);
                    else if (t <= 12) fullArt = Math.min(10, cw);
                    else if (t <= 15) fullArt = Math.round(cw * 0.75);
                    else fullArt = cw;
                }
            }
            const fullCav = calcCavForFront(fullFront);
            const fullInf = fullFront - fullCav;
            const fullTotal = fullFront + fullArt;
            let inf = fullInf,
                cav = fullCav,
                art = fullArt,
                extraReinf = 0,
                usedBudget = false;
            if (budgetN > 0) {
                usedBudget = true;
                if (budgetN >= fullTotal) {
                    extraReinf = budgetN - fullTotal;
                } else {
                    let bestScore = -1,
                        best = [budgetN, 0, 0];
                    const maxArtAllowed = t >= 7 ? Math.min(cw, mode === 'budget' && t <= 12 ? 1 : fullArt) : 0;
                    for (let a = 0; a <= maxArtAllowed; a++) {
                        const f = budgetN - a;
                        if (f <= 0) continue;
                        const minReqFront = a > 0 ? a + (a >= 10 ? 2 : 1) : 1;
                        if (f < minReqFront) continue;
                        const c = calcCavForFront(f);
                        const iCnt = f - c;
                        const actCav = Math.min(cw, c);
                        const actInf = Math.min(cw - actCav, iCnt);
                        const actArt = Math.min(cw, a);
                        const score = actInf * dInf + actCav * dCav + actArt * dArtBack + Math.min(buffer, Math.max(0, f - cw)) * 0.01;
                        if (score > bestScore) {
                            bestScore = score;
                            best = [iCnt, c, a];
                        }
                    } [inf, cav, art] = best;
                }
            }
            const activeCav = dCav >= dInf ? Math.min(cw, cav) : Math.max(0, Math.min(cav, cw - inf));
            const activeInf = Math.min(cw - activeCav, inf);
            const activeArt = Math.min(cw, art);
            const dmgInf = activeInf * dInf;
            const dmgCav = activeCav * dCav;
            const dmgArt = activeArt * dArtBack;
            const totalDmg = dmgInf + dmgCav + dmgArt;
            const fireTotal = activeInf * infFireD + activeCav * cavFireD + activeArt * artFireD;
            const shockTotal = activeInf * infShockD + activeCav * cavShockD + activeArt * artShockD;
            const totalK = inf + cav + art;
            const splitInfo = splitBySupply(inf, cav, art, supplyLimit);
            const splitNeeded = splitInfo.parts > 1;
            const splitTxt = splitInfo.shortText;
            const reinfEach = Math.max(10, Math.round(cw / 2));
            const reinfWaves = extraReinf > 0 ? Math.max(1, Math.round(extraReinf / reinfEach)) : (t >= 26 ? 3 : (t >= 16 ? 2 : 1));
            const reinfTxt = extraReinf > 0 ? wavesText(extraReinf,reinfWaves,'步') : `${t>=16?(t>=26?'3队':'2~3队'):(t>=11?'2队':'1~2队')} × ${reinfEach}步`;
            return {
                t, cw, tac, effTac, morale, discipline, discMult, terrain, isHorde, shockTerrainMult, supplyLimit, flank,
                infF, infS, cavF, cavS, artF, artS,
                dInf, dCav, dArtBack, eta, ratioCap, safeRatio, buffer,
                inf, cav, art, totalK, frontTotal: inf + cav,
                activeInf, activeCav, activeArt,
                dmgInf, dmgCav, dmgArt, totalDmg, fireTotal, shockTotal,
                splitNeeded, splitInfo, splitTxt, splitHalfK: splitInfo.perMax,
                reinfTxt, extraReinf, usedBudget, budgetN, fullTotal
            };
        }
        const TECH_SPIKE_NOTES = {"4":"军科 4 · 战宽 20，基础战术 0.75，步兵射击 0.35，炮兵射击 0.0。请另行核对可选兵种。","6":"军科 6 · 战宽 24，基础战术 1.0，步兵射击 0.55，炮兵射击 0.0。请另行核对可选兵种。","7":"军科 7 · 战宽 24，基础战术 1.25，步兵射击 0.55，炮兵射击 1.0。请另行核对可选兵种。","9":"军科 9 · 战宽 25，基础战术 1.5，步兵射击 0.8，炮兵射击 1.0。请另行核对可选兵种。","12":"军科 12 · 战宽 27，基础战术 1.75，步兵射击 0.8，炮兵射击 1.0。请另行核对可选兵种。","13":"军科 13 · 战宽 27，基础战术 1.75，步兵射击 0.8，炮兵射击 1.4。请另行核对可选兵种。","15":"军科 15 · 战宽 29，基础战术 2.0，步兵射击 1.1，炮兵射击 1.4。请另行核对可选兵种。","16":"军科 16 · 战宽 30，基础战术 2.0，步兵射击 1.1，炮兵射击 2.4。请另行核对可选兵种。","22":"军科 22 · 战宽 36，基础战术 2.5，步兵射击 1.6，炮兵射击 4.4。请另行核对可选兵种。","26":"军科 26 · 战宽 40，基础战术 3.0，步兵射击 1.6，炮兵射击 6.4。请另行核对可选兵种。"};
        const openWikiModalBtn = $('openWikiModalBtn'),
            wikiModalOverlay = $('wikiModalOverlay'),
            wikiToggleStripBtn = $('wikiToggleStripBtn');
        const wikiSearchInput = $('wikiSearchInput'),
            wikiCatBar = $('wikiCatBar'),
            wikiGuideList = $('wikiGuideList');
        const wikiDetailScroll = $('wikiDetailScroll'),
            wikiDetailBadge = $('wikiDetailBadge'),
            wikiDetailCat = $('wikiDetailCat');
        const wikiDetailSource = $('wikiDetailSource'),
            wikiDetailTitle = $('wikiDetailTitle'),
            wikiDetailSummary = $('wikiDetailSummary');
        const wikiDetailSteps = $('wikiDetailSteps'),
            wikiTableSection = $('wikiTableSection'),
            wikiTableTitle = $('wikiTableTitle');
        const wikiTableHead = $('wikiTableHead'),
            wikiTableBody = $('wikiTableBody'),
            wikiDetailFormula = $('wikiDetailFormula');
        const wikiDetailPitfall = $('wikiDetailPitfall'),
            wikiCmdSection = $('wikiCmdSection'),
            wikiDetailCmds = $('wikiDetailCmds');
        const wikiPrevBtn = $('wikiPrevBtn'),
            wikiNextBtn = $('wikiNextBtn');
        const wikiCompCalcSection = $('wikiCompCalcSection'),
            compTechBadge = $('compTechBadge'),
            compTechSlider = $('compTechSlider');
        const compTechQuickBar = $('compTechQuickBar'),
            compStyleBar = $('compStyleBar'),
            compMainVal = $('compMainVal');
        const compMainSub = $('compMainSub'),
            compSplitVal = $('compSplitVal'),
            compSplitSub = $('compSplitSub');
        const compReinfVal = $('compReinfVal'),
            compReinfSub = $('compReinfSub'),
            compAdviceBox = $('compAdviceBox');
        const wikiTipStrip = $('wikiTipStrip'),
            wikiTipOpenBtn = $('wikiTipOpenBtn'),
            wikiTipPill = $('wikiTipPill');
        const wikiTipCat = $('wikiTipCat'),
            wikiTipText = $('wikiTipText'),
            wikiTipCalcBtn = $('wikiTipCalcBtn');
        const wikiTipDetailBtn = $('wikiTipDetailBtn'),
            wikiTipNextBtn = $('wikiTipNextBtn'),
            wikiTipDismissBtn = $('wikiTipDismissBtn');
        let activeWikiCat = 'all';
        let activeWikiId = WIKI_GUIDES[0].id;
        let wikiSearchQuery = '';
        let wikiTipHidden = Boolean(loadStorage(STORAGE_KEYS.wikiTipHidden, false));
        let compTech = 16;
        let compStyle = 'standard';
        const combatTipIndices = WIKI_GUIDES.map((g, i) => (g.cat === 'comp' || g.cat === 'combat') ? i : -1).filter((i) => i >= 0);
        let currentTipIdx = combatTipIndices.length ? combatTipIndices[Math.floor(Math.random() * combatTipIndices.length)] : 0;

        function resolveWikiCmd(rawCmd) {
            const tagVal = (globalLinkEnabled && globalTag) ? globalTag : 'TUR';
            const provVal = (globalLinkEnabled && globalProv) ? globalProv : '151';
            return String(rawCmd || '').replace(/\{TAG\}/g, tagVal).replace(/\{PROV\}/g, provVal);
        }

        function renderArmyCompCalc() {
            const mode = compStyle === 'budget' ? 'budget' : (compStyle === 'cav' ? 'standard' : 'standard');
            const opts = compStyle === 'cav' ? {
                mode: 'standard',
                ratioPct: 60,
                cavCa: 35
            } : {
                mode,
                ratioPct: 50
            };
            const r = computeArmyFormula(compTech, opts);
            compTechBadge.textContent = `军科 ${r.t} · 宽${r.cw}`;
            if (Number(compTechSlider.value) !== r.t) compTechSlider.value = String(r.t);
            compTechQuickBar.querySelectorAll('[data-comp-tech]').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.compTech) === r.t));
            compStyleBar.querySelectorAll('[data-comp-style]').forEach((b) => b.classList.toggle('is-active', b.dataset.compStyle === compStyle));
            compMainVal.textContent = `${r.inf}步 / ${r.cav}骑 / ${r.art}炮`;
            compMainSub.textContent = `一队共 ${r.totalK}k 人 · 当前战场宽度 ${r.cw} 格`;
            compSplitVal.textContent = r.splitTxt;
            compSplitSub.textContent = r.splitNeeded ? `每队约 ${r.splitHalfK}k 人，平时走相邻两省防损耗，开打前 1 天合兵！` : '人数不多可以直接推进，注意避开山地和冬天即可。';
            compReinfVal.textContent = r.reinfTxt;
            compReinfSub.textContent = '可在邻省待命。根据战况与抵达日期分批增援。';
            const leadMsg = r.fireTotal >= r.shockTotal ? '当前以【火力】输出为主（优先选高火力将领）。' : '当前以【冲击】输出为主（优先选高冲击将领）。';
            const spikeMsg = TECH_SPIKE_NOTES[r.t] || '点击右上角「打开独立配兵换算器」可按手头兵力精准换算！';
            compAdviceBox.textContent = `${leadMsg} ${spikeMsg}`;
        }

        function syncWikiTipStrip() {
            if (!wikiTipStrip) return;
            wikiTipStrip.classList.toggle('is-dismissed', wikiTipHidden);
            if (wikiToggleStripBtn) {
                wikiToggleStripBtn.textContent = wikiTipHidden ? '顶部贴士条：关' : '顶部贴士条：开';
                wikiToggleStripBtn.setAttribute('aria-pressed', String(!wikiTipHidden));
            }
            const tip = WIKI_GUIDES[currentTipIdx] || WIKI_GUIDES[0];
            if (!tip) return;
            const isCombat = tip.cat === 'comp' || tip.cat === 'combat';
            if (wikiTipPill) {
                wikiTipPill.classList.toggle('is-combat', isCombat);
                wikiTipPill.textContent = tip.cat === 'comp' ? '配兵教学' : (tip.cat === 'combat' ? '高伤打法' : 'Wiki 进阶');
            }
            wikiTipCat.textContent = tip.catLabel;
            setEffectRichText(wikiTipText,tip.tipOneLiner || `${tip.title} — ${tip.summary}`,null);
        }

        function getFilteredWikiGuides() {
            const q = (wikiSearchQuery || '').trim().toLowerCase();
            return WIKI_GUIDES.filter((g) => {
                if (activeWikiCat !== 'all' && g.cat !== activeWikiCat) return false;
                if (q) {
                    const stepsHay = Array.isArray(g.steps) ? g.steps.map((s) => `${s.h} ${s.d}`).join(' ') : '';
                    const hay = `${g.title} ${g.catLabel} ${g.badge} ${g.summary} ${g.tipOneLiner||''} ${g.slang||''} ${stepsHay} ${g.formula} ${g.pitfall} ${g.source}`.toLowerCase();
                    if (!hay.includes(q) && !isSubsequence(q, hay)) return false;
                }
                return true;
            });
        }

        function getActiveWikiGuide(filteredList) {
            const pool = Array.isArray(filteredList) && filteredList.length ? filteredList : WIKI_GUIDES;
            return pool.find((g) => g.id === activeWikiId) || pool[0];
        }

        function renderWikiGuides() {
            wikiCatBar.querySelectorAll('[data-wiki-cat]').forEach((b) => b.classList.toggle('is-active', b.dataset.wikiCat === activeWikiCat));
            const filtered = getFilteredWikiGuides(),
                current = getActiveWikiGuide(filtered);
            if (current && filtered.some((g) => g.id === current.id)) activeWikiId = current.id;
            if (!filtered.length) {
                wikiGuideList.replaceChildren(el('p', {
                    css: 'margin:0.8rem 0;font-size:12px;color:var(--text-muted);text-align:center;'
                }, '未找到匹配的教学条目，请尝试精简关键词'));
            } else {
                wikiGuideList.replaceChildren(...filtered.map((g) => el('button', {
                    type: 'button',
                    cls: 'wiki-list-btn' + (g.featured ? ' is-featured' : '') + (g.id === activeWikiId ? ' is-active' : ''),
                    data: {
                        wikiId: g.id
                    },
                    role: 'option',
                    'aria-selected': String(g.id === activeWikiId)
                }, el('div', {
                    cls: 'wiki-list-top'
                }, el('span', {
                    cls: 'wiki-list-title'
                }, g.title), el('span', {
                    cls: 'wiki-list-badge'
                }, g.badge)), el('div', {
                    cls: 'wiki-list-sub'
                }, `${g.catLabel} · ${g.summary}`))));
            }
            if (!current) return;
            wikiDetailBadge.textContent = current.badge;
            wikiDetailCat.textContent = current.catLabel;
            wikiDetailSource.replaceChildren(el('a',{target:'_blank',rel:'noopener noreferrer',css:'color:inherit;text-underline-offset:3px;',href:'https://eu4.paradoxwikis.com/'+encodeURIComponent(current.source.split(' · ').pop().replace(/ /g,'_'))},current.source+' ↗'));
            wikiDetailTitle.textContent = current.title;
            setEffectRichText(wikiDetailSummary,current.summary,null);
            if (wikiCompCalcSection) {
                const showCalc = Boolean(current.hasCompCalc);
                wikiCompCalcSection.style.display = showCalc ? '' : 'none';
                if (showCalc) renderArmyCompCalc();
            }
            wikiDetailSteps.replaceChildren(...(Array.isArray(current.steps) ? current.steps : []).map((st, idx) => el('li', {
                cls: 'wiki-step-item'
            }, el('span', {
                cls: 'wiki-step-num'
            }, `步骤 ${idx+1}`), el('div', {
                cls: 'wiki-step-body'
            }, el('div', {
                cls: 'wiki-step-head'
            }, st.h), el('div', {
                cls: 'wiki-step-desc'
            }, buildRichEffectFrag(st.d, null))))));
            if (current.table && Array.isArray(current.table.headers) && Array.isArray(current.table.rows)) {
                wikiTableSection.style.display = '';
                wikiTableTitle.textContent = current.tableTitle || '实战速查表';
                wikiTableHead.replaceChildren(el('tr', null, current.table.headers.map((h) => el('th', null, h))));
                wikiTableBody.replaceChildren(...current.table.rows.map((row) => el('tr', null, row.map((cell) => el('td', null, cell)))));
            } else {
                wikiTableSection.style.display = 'none';
                wikiTableHead.replaceChildren();
                wikiTableBody.replaceChildren();
            }
            setEffectRichText(wikiDetailFormula,current.formula,null);
            setEffectRichText(wikiDetailPitfall,current.pitfall,null);
            const cmds = Array.isArray(current.cmds) ? current.cmds : [];
            wikiCmdSection.style.display = cmds.length ? '' : 'none';
            wikiDetailCmds.replaceChildren(...cmds.map((c) => {
                const resolved = resolveWikiCmd(c.cmd);
                const copyBtn = el('button', {
                    type: 'button',
                    cls: 'tool-btn is-accent',
                    css: 'padding:0.28rem 0.62rem;font-size:11.8px;'
                }, createIcon('#i-copy'), el('span', {
                    cls: 'btn-text'
                }, '复制'));
                copyBtn.addEventListener('click', () => handleCopyButton(resolved, copyBtn, `${current.title} · ${c.note}`));
                return el('div', {
                    cls: 'wiki-cmd-row'
                }, el('div', {
                    cls: 'wiki-cmd-info'
                }, el('code', {
                    cls: 'wiki-cmd-code'
                }, resolved), el('span', {
                    cls: 'wiki-cmd-note'
                }, buildRichEffectFrag((/\{TAG\}/.test(c.cmd)&&!(globalLinkEnabled&&globalTag)?'示例目标 TUR · ':/\{PROV\}/.test(c.cmd)&&!(globalLinkEnabled&&globalProv)?'示例省份 151 · ' :'')+c.note,null))), el('div', {
                    cls: 'wiki-cmd-actions'
                }, copyBtn, el('button', {
                    type: 'button',
                    cls: 'tool-btn is-ghost',
                    css: 'padding:0.28rem 0.52rem;font-size:11.5px;',
                    title: '加入底部临时队列',
                    on: {
                        click: () => addToExecQueue(resolved, current.title, c.note)
                    }
                }, '+ 队列')));
            }));
            const curPos = filtered.findIndex((g) => g.id === current.id);
            wikiPrevBtn.disabled = wikiNextBtn.disabled = filtered.length <= 1;
            if (curPos >= 0) {
                wikiPrevBtn.title = `上一条 (${curPos+1}/${filtered.length})`;
                wikiNextBtn.title = `下一条 (${curPos+1}/${filtered.length})`;
            }
            wikiDetailScroll.scrollTop = 0;
        }

        function stepWikiGuide(delta) {
            const filtered = getFilteredWikiGuides();
            if (filtered.length <= 1) return;
            const idx = filtered.findIndex((g) => g.id === activeWikiId);
            const nextIdx = idx < 0 ? 0 : (idx + delta + filtered.length) % filtered.length;
            activeWikiId = filtered[nextIdx].id;
            renderWikiGuides();
            const activeEl = wikiGuideList.querySelector('.wiki-list-btn.is-active');
            if (activeEl) activeEl.scrollIntoView({
                block: 'nearest'
            });
        }

        function openWikiModal(preferredId = '', triggerEl = openWikiModalBtn) {
            if (preferredId) {
                activeWikiId = preferredId;
                activeWikiCat = 'all';
                wikiSearchQuery = '';
                wikiSearchInput.value = '';
            }
            renderWikiGuides();
            openModal('wikiModalOverlay', triggerEl);
            const activeEl = wikiGuideList.querySelector('.wiki-list-btn.is-active');
            if (activeEl) activeEl.scrollIntoView({
                block: 'nearest'
            });
        }
        on(openWikiModalBtn, 'click', () => openWikiModal('', openWikiModalBtn));
        on(wikiTipOpenBtn, 'click', () => openWikiModal((WIKI_GUIDES[currentTipIdx] || WIKI_GUIDES[0]).id, wikiTipOpenBtn));
        on(wikiTipCalcBtn, 'click', () => openArmyCompModal(null, wikiTipCalcBtn));
        on(wikiTipDetailBtn, 'click', () => openWikiModal((WIKI_GUIDES[currentTipIdx] || WIKI_GUIDES[0]).id, wikiTipDetailBtn));
        on(wikiTipNextBtn, 'click', () => {
            currentTipIdx = (currentTipIdx + 1) % WIKI_GUIDES.length;
            syncWikiTipStrip();
        });
        on(wikiTipDismissBtn, 'click', () => {
            wikiTipHidden = true;
            saveStorage(STORAGE_KEYS.wikiTipHidden, true);
            syncWikiTipStrip();
            showToast('已隐藏顶部贴士条，可随时在「配兵与实战教学」内重新开启');
        });
        on(wikiToggleStripBtn, 'click', () => {
            wikiTipHidden = !wikiTipHidden;
            saveStorage(STORAGE_KEYS.wikiTipHidden, wikiTipHidden);
            syncWikiTipStrip();
        });
        on(compTechSlider, 'input', () => {
            compTech = Number(compTechSlider.value) || 16;
            renderArmyCompCalc();
        });
        on(compTechQuickBar, 'click', (e) => {
            const b = e.target.closest('[data-comp-tech]');
            if (b) {
                compTech = Number(b.dataset.compTech) || 16;
                renderArmyCompCalc();
            }
        });
        on(compStyleBar, 'click', (e) => {
            const b = e.target.closest('[data-comp-style]');
            if (b) {
                compStyle = b.dataset.compStyle;
                renderArmyCompCalc();
            }
        });
        on(wikiCatBar, 'click', (e) => {
            const b = e.target.closest('[data-wiki-cat]');
            if (!b) return;
            activeWikiCat = b.dataset.wikiCat;
            let hits = getFilteredWikiGuides();
            if (!hits.length && wikiSearchQuery) {
                wikiSearchQuery = '';
                wikiSearchInput.value = '';
                hits = getFilteredWikiGuides();
            }
            if (hits.length && !hits.some((g) => g.id === activeWikiId)) activeWikiId = hits[0].id;
            renderWikiGuides();
        });
        let wikiSearchTimer = 0;
        const commitWikiSearch = () => {
            clearTimeout(wikiSearchTimer);
            wikiSearchTimer = 0;
            wikiSearchQuery = wikiSearchInput.value;
            const hits = getFilteredWikiGuides();
            if (hits.length && !hits.some((g) => g.id === activeWikiId)) activeWikiId = hits[0].id;
            renderWikiGuides();
        };
        on(wikiSearchInput, 'input', (e) => {
            clearTimeout(wikiSearchTimer);
            if (!e.isComposing) wikiSearchTimer = setTimeout(commitWikiSearch, 50);
        });
        on(wikiSearchInput, 'compositionend', commitWikiSearch);
        on(wikiGuideList, 'click', (e) => {
            const b = e.target.closest('[data-wiki-id]');
            if (b) {
                activeWikiId = b.dataset.wikiId;
                renderWikiGuides();
            }
        });
        on(wikiPrevBtn, 'click', () => stepWikiGuide(-1));
        on(wikiNextBtn, 'click', () => stepWikiGuide(1));
        syncWikiTipStrip();
        const ARMY_PRESETS = {
            standard: {
                label: '常规大国',
                ratioPct: 50,
                infCa: 0,
                cavCa: 0,
                artCa: 0,
                flatTerrain: false
            },
            prussia: {
                label: '步兵强国',
                ratioPct: 50,
                infCa: 25,
                cavCa: 0,
                artCa: 10,
                flatTerrain: false
            },
            poland: {
                label: '骑兵强国',
                ratioPct: 60,
                infCa: 0,
                cavCa: 40,
                artCa: 0,
                flatTerrain: false
            },
            horde: {
                label: '纯长生天全骑',
                ratioPct: 100,
                infCa: 0,
                cavCa: 35,
                artCa: 0,
                flatTerrain: true
            },
            ottoman: {
                label: '奥斯曼/早期冲',
                ratioPct: 60,
                infCa: 10,
                cavCa: 15,
                artCa: 0,
                flatTerrain: false
            },
            artillery: {
                label: '火炮强国',
                ratioPct: 50,
                infCa: 10,
                cavCa: 0,
                artCa: 25,
                flatTerrain: false
            }
        };
        const UNIT_TECH_GROUPS = __D.UNIT_TECH_GROUPS;
        const ARTILLERY_UNITS = [[7,"大型青铜臼炮 / 早期榴弹炮","大青铜臼炮(火1/1·冲0/0·士1/0)多1火防；早期榴弹炮(火1/0·冲0/0·士1/1)多1士防。两型防点均 <2，前排传导均为 0/0/0，主要作围城拆堡。","0火 / 0冲 / 0士"],[10,"长管炮 / 攻城炮","攻城炮(火2/0·冲0/0·士1/1)偏火力；长管炮(火1/1·冲0/0·士2/1)偏士气攻。前排传导仍为 0/0/0。","0火 / 0冲 / 0士"],[13,"小型铸铁加农炮 / 大型铸铁加农炮","推荐小铸铁(火2/1·冲0/0·士2/2)：首次向前排传导 +1 士防！大铸铁(火2/1·冲1/0·士2/1)不传导士防。","小铸铁：+0火 / +0冲 / +1士"],[16,"密闭装填半加农炮 / 半长管炮","质变档！密闭半加农(火2/2·冲1/0·士2/2)向前排传导 +1 火防 & +1 士防，野战全面优于半长管(火2/1·冲1/1·士2/2)。","密闭半加农：+1火 / +0冲 / +1士"],[18,"皮革炮 / 前膛装填加农炮","两型传导相同(+1火/+1士)；皮革炮(火2/2·冲1/1·士3/2)偏士气输出，前膛加农(火2/2·冲1/1·士2/3)偏士气防守。","两型均：+1火 / +0冲 / +1士"],[20,"旋转加农炮 / 榴弹炮","两型传导相同(+1火/+1士)；旋转加农(火3/2·冲1/1·士3/3)士防更高更稳，榴弹炮(火3/2·冲2/1·士3/2)多1冲攻。","两型均：+1火 / +0冲 / +1士"],[22,"骑炮兵 / 库霍恩臼炮","两型传导相同(+1火/+1士)；骑炮兵(火3/3·冲1/1·士3/3)多1火防，库霍恩臼炮(火3/2·冲1/1·士4/3)士气打击极强。","两型均：+1火 / +0冲 / +1士"],[25,"独角兽炮 / 皇家臼炮","首选独角兽炮(火4/3·冲1/2·士4/4)：三防全传导(+1火/+1冲/+2士)！皇家臼炮(火4/3·冲2/1·士4/4)少了 +1 冲防传导。","独角兽炮：+1火 / +1冲 / +2士"],[29,"快速火炮 / 炮兵集群","终极档均传导 +2火/+1冲/+2士；快速火炮(火4/4·冲1/2·士5/4)士气爆发最高，炮兵集群(火4/4·冲2/2·士4/4)冲攻略高。","两型均：+2火 / +1冲 / +2士"]];
        const TAG_TO_TECH_GROUP = {
            "TUR": "anatolian",
            "RUM": "anatolian",
            "KAR": "anatolian",
            "AQK": "anatolian",
            "AKK": "anatolian",
            "RUS": "eastern",
            "MOS": "eastern",
            "NOV": "eastern",
            "POL": "eastern",
            "PLC": "eastern",
            "LIT": "eastern",
            "HUN": "eastern",
            "BYZ": "eastern",
            "SER": "eastern",
            "WAL": "eastern",
            "BUL": "eastern",
            "BOH": "western",
            "TEU": "western",
            "MAM": "muslim",
            "EGY": "muslim",
            "PER": "muslim",
            "ERS": "muslim",
            "TIM": "muslim",
            "MOR": "muslim",
            "TUN": "muslim",
            "ARB": "muslim",
            "ADU": "muslim",
            "QAR": "muslim",
            "OIR": "nomad",
            "YUA": "nomad",
            "MGE": "nomad",
            "KAZ": "nomad",
            "GOL": "nomad",
            "GLH": "nomad",
            "CRI": "nomad",
            "CHG": "nomad",
            "MJZ": "nomad",
            "MCH": "nomad",
            "MNG": "chinese",
            "QNG": "chinese",
            "JAP": "chinese",
            "ODA": "chinese",
            "ASK": "chinese",
            "KOR": "chinese",
            "AYU": "chinese",
            "SIA": "chinese",
            "DAI": "chinese",
            "MAJ": "chinese",
            "MSA": "chinese",
            "MLC": "chinese",
            "TAU": "chinese",
            "MUG": "indian",
            "VIJ": "indian",
            "BHA": "indian",
            "BAH": "indian",
            "DEC": "indian",
            "HIN": "indian",
            "BNG": "indian",
            "DLH": "indian",
            "ETH": "african",
            "AKS": "african",
            "MAL": "african",
            "SON": "african",
            "ZAN": "african",
            "KON": "african",
            "AZT": "american",
            "INC": "american",
            "CSU": "american",
            "MAY": "american"
        };
        const KEY_TECH_ROWS = [1, 3, 4, 6, 7, 8, 9, 13, 15, 16, 20, 22, 25, 26, 30, 32];
        const openArmyCompBtn = $('openArmyCompBtn'),
            armyCompModalOverlay = $('armyCompModalOverlay'),
            armyGoCombatGuideBtn = $('armyGoCombatGuideBtn'),
            armySyncIdeaBtn = $('armySyncIdeaBtn');
        const wikiJumpArmyCompBtn = $('wikiJumpArmyCompBtn'),
            armyTechDecBtn = $('armyTechDecBtn'),
            armyTechIncBtn = $('armyTechIncBtn');
        const armyTechBadge = $('armyTechBadge'),
            armyTechSlider = $('armyTechSlider'),
            armyMilestoneBar = $('armyMilestoneBar'),
            armyStrategyBar = $('armyStrategyBar');
        const armyOwnInfInput = $('armyOwnInfInput'),
            armyOwnCavInput = $('armyOwnCavInput'),
            armyOwnArtInput = $('armyOwnArtInput');
        const armyFillIdealBtn = $('armyFillIdealBtn'),
            armyClearOwnedBtn = $('armyClearOwnedBtn'),
            armySamplePoolBar = $('armySamplePoolBar');
        const armyPresetBar = $('armyPresetBar'),
            armyRatioBar = $('armyRatioBar'),
            armyRatioCustomInput = $('armyRatioCustomInput'),
            armyDiscInput = $('armyDiscInput'),
            armySupplyInput = $('armySupplyInput'),
            armyTerrainBar = $('armyTerrainBar'),
            armyFlatTerrainChk = $('armyFlatTerrainChk');
        const armyInfCaInput = $('armyInfCaInput'),
            armyCavCaInput = $('armyCavCaInput'),
            armyArtCaInput = $('armyArtCaInput');
        const armyKpiStrip = $('armyKpiStrip'),
            armyMeterTitle = $('armyMeterTitle'),
            armyMeterPct = $('armyMeterPct'),
            armyMeterFill = $('armyMeterFill');
        const armyBarInf = $('armyBarInf'),
            armyBarCav = $('armyBarCav'),
            armyBarArt = $('armyBarArt'),
            armyDmgLegend = $('armyDmgLegend');
        const armyBfTitle = $('armyBfTitle'),
            armyBfFront = $('armyBfFront'),
            armyBfBack = $('armyBfBack'),
            armyBfFoot = $('armyBfFoot');
        const armyEconGrid = $('armyEconGrid'),
            armySquadGrid = $('armySquadGrid'),
            armyDiagList = $('armyDiagList'),
            armyCmdChips = $('armyCmdChips');
        const armyCopyPlanBtn = $('armyCopyPlanBtn'),
            armyTableModeBar = $('armyTableModeBar'),
            armyTableBody = $('armyTableBody'),
            armyTableHint = $('armyTableHint');
        const armyTechGroupBar = $('armyTechGroupBar'),
            armyTechGroupHint = $('armyTechGroupHint'),
            armyUnitHeading = $('armyUnitHeading'),
            armyUnitCards = $('armyUnitCards');
        const armyFortLevelBar = $('armyFortLevelBar'),
            armyNapoleonChk = $('armyNapoleonChk'),
            armySiegePolicyChk = $('armySiegePolicyChk'),
            armySiegeSummary = $('armySiegeSummary'),
            armySiegeTiers = $('armySiegeTiers');
        const savedArmyPref = loadStorage(STORAGE_KEYS.armyCompPref, null) || {};
        let {
            tech: armyTech,
            mode: armyMode,
            ownInf: armyOwnInf,
            ownCav: armyOwnCav,
            ownArt: armyOwnArt,
            ratioPct: armyRatioPct,
            infCa: armyInfCa,
            cavCa: armyCavCa,
            artCa: armyArtCa,
            flatTerrain: armyFlatTerrain,
            terrain: armyTerrain,
            discipline: armyDiscipline,
            supplyLimit: armySupplyLimit,
            tmode: armyTableMode,
            techGroup: armyTechGroup,
            fortLv: armyFortLv,
            napoleon: armyNapoleon,
            siegePolicy: armySiegePolicy
        } = armyPrefs(savedArmyPref);

        function snapshotArmy() {
            return {
                tech: armyTech,
                mode: armyMode,
                ownInf: armyOwnInf,
                ownCav: armyOwnCav,
                ownArt: armyOwnArt,
                ratioPct: armyRatioPct,
                infCa: armyInfCa,
                cavCa: armyCavCa,
                artCa: armyArtCa,
                flatTerrain: armyFlatTerrain,
                terrain: armyTerrain,
                discipline: armyDiscipline,
                supplyLimit: armySupplyLimit,
                tmode: armyTableMode,
                techGroup: armyTechGroup,
                fortLv: armyFortLv,
                napoleon: armyNapoleon,
                siegePolicy: armySiegePolicy
            };
        }

        function applyArmy(p) {
            clearTimeout(armySaveTimer);
            armySaveTimer = 0;
            ({
                tech: armyTech,
                mode: armyMode,
                ownInf: armyOwnInf,
                ownCav: armyOwnCav,
                ownArt: armyOwnArt,
                ratioPct: armyRatioPct,
                infCa: armyInfCa,
                cavCa: armyCavCa,
                artCa: armyArtCa,
                flatTerrain: armyFlatTerrain,
                terrain: armyTerrain,
                discipline: armyDiscipline,
                supplyLimit: armySupplyLimit,
                tmode: armyTableMode,
                techGroup: armyTechGroup,
                fortLv: armyFortLv,
                napoleon: armyNapoleon,
                siegePolicy: armySiegePolicy
            } = p);
        }
        let currentArmyPlanCopyText = '';
        let armySaveTimer = 0,
            armyRenderRaf = 0,
            armyPendingScroll = false,
            currentArmyView = 'result';
        const armyPaneDirty = {
            result: true,
            units: true,
            table: true
        };

        function flushArmyPref() {
            clearTimeout(armySaveTimer);
            armySaveTimer = 0;
            return saveStorage(STORAGE_KEYS.armyCompPref, snapshotArmy());
        }

        function saveArmyPref() {
            clearTimeout(armySaveTimer);
            armySaveTimer = setTimeout(flushArmyPref, 220);
        }

        function scheduleArmyRender(scrollActiveRow = false) {
            if (scrollActiveRow) armyPendingScroll = true;
            if (!armyRenderRaf) {
                armyRenderRaf = requestAnimationFrame(() => {
                    const sc = armyPendingScroll;
                    armyPendingScroll = false;
                    armyRenderRaf = 0;
                    renderArmyCompWorkbench(sc);
                });
            }
        }

        function getArmyFormulaOpts() {
            return {
                mode: armyMode,
                ratioPct: armyRatioPct,
                infCa: armyInfCa,
                cavCa: armyCavCa,
                artCa: armyArtCa,
                flatTerrain: armyFlatTerrain,
                terrain: armyTerrain,
                discipline: armyDiscipline,
                supplyLimit: armySupplyLimit
            };
        }

        function calcArmyEcon(inf, cav, art, tech) {
            const recruit = inf * 10 + cav * 25 + art * 30;
            const techMult = 1 + 0.02 * Math.max(0, tech);
            const maint = (inf * 0.20 + cav * 0.50 + art * 0.60) * techMult;
            return {
                recruit,
                maint
            };
        }

        function getPlainTechTip(r) {
            if (r.t < 7) return r.cav === 0 ? '无炮期：当前步兵更强，可考虑以步兵为主' : `无炮期：靠 ${r.cav} 团骑兵两翼侧翼爆发，上高冲击将领`;
            if (r.t <= 12) return armyMode === 'maxdps' ? `极限模式满炮压制（经济极重），常规带 1~5 门拆堡即可` : `前期炮兵战伤低，带 ${r.art} 门帮拆城堡就行`;
            if (r.t <= 15) return '炮兵伤害起飞，经济宽裕就可以逐步铺满后排炮';
            if (r.t === 16) return '★ 炮兵射击 1.4 → 2.4，可增配后排炮兵';
            if (r.t < 22) return '满炮后排主宰战场，大仗记得用纯步兵分批添油';
            if (r.t < 26) return '后期重火力阶段，优先高火力将领 + 高防炮兵护前排';
            return '战场宽度封顶 40！终极满编主力 + 邻省纯步添油';
        }

        function allocateOwnedTroops(tech, ownInf, ownCav, ownArt, opts) {
            const idealFormula = computeArmyFormula(tech, opts);
            const {
                t, cw, tac, effTac, morale, discipline, discMult, terrain, isHorde, shockTerrainMult, supplyLimit,
                flank, infF, infS, cavF, cavS, artF, artS, dInf, dCav, dArtBack,
                ratioCap: rc, safeRatio, buffer: buf
            } = idealFormula;
            const infCa = (Number(opts.infCa) || 0) / 100;
            const cavCa = (Number(opts.cavCa) || 0) / 100;
            const artCa = (Number(opts.artCa) || 0) / 100;
            const isPureHorde = rc >= 1.0;

            const buildStack = (aI, aC, aA, reference = false) => {
                if (aI === 0 && aC === 0) {
                    const bareArt = t >= 7 ? Math.min(cw, aA) : 0;
                    return {
                        inf: 0, cav: 0, art: bareArt,
                        actI: 0, actC: 0, actA: 0,
                        exposedArt: bareArt, unshieldedArt: 0,
                        cavPenForced: false,
                        ratioHealth: evaluateCavRatioHealth(0, 0, rc)
                    };
                }
                let actI = 0, actC = 0, cavPenForced = false;
                if (aI === 0 && aC > 0 && rc < 1.0) {
                    actC = Math.min(cw, aC);
                    cavPenForced = true;
                } else {
                    let bestScore = -1e18;
                    const target = idealFormula.activeCav;
                    for (let c = 0; c <= Math.min(aC, cw); c++) {
                        const i = Math.min(aI, cw - c);
                        if (c > (i + c) * safeRatio + 1e-9) continue;
                        const score = (i + c) * 10000 + (reference || opts.mode === 'maxdps' ? i * dInf + c * dCav : -Math.abs(c - target));
                        if (score > bestScore) {
                            bestScore = score;
                            actI = i;
                            actC = c;
                        }
                    }
                }
                const remI = aI - actI, remC = aC - actC;
                const wantBuf = actI + actC >= cw || aA > 0;
                const bufI = wantBuf && !(isPureHorde && actC === cw) ? Math.min(remI, buf) : 0;
                const bufC = wantBuf && isPureHorde ? Math.min(remC, buf - bufI) : 0;
                const mInf = actI + bufI, mCav = actC + bufC;
                const mArt = t >= 7 ? Math.min(cw, aA) : 0;
                const unshieldedArt = Math.max(0, mArt - (actI + actC));
                return {
                    inf: mInf, cav: mCav, art: mArt,
                    actI, actC, actA: mArt,
                    exposedArt: 0, unshieldedArt,
                    cavPenForced,
                    ratioHealth: evaluateCavRatioHealth(mInf, mCav, rc)
                };
            };

            const main = buildStack(ownInf, ownCav, ownArt);
            let remInf = ownInf - main.inf,
                remCav = ownCav - main.cav,
                remArt = ownArt - main.art;

            const extraStacks = [];
            const requireArtForExtra = t >= 13 || (t >= 7 && opts.mode === 'maxdps');
            const minArtForExtra = requireArtForExtra ? Math.max(6, Math.round(cw * 0.4)) : 0;
            while (extraStacks.length < 12 && (remInf + remCav) >= cw && (!requireArtForExtra || remArt >= minArtForExtra)) {
                const sx = buildStack(remInf, remCav, remArt);
                if (sx.inf + sx.cav < cw || (requireArtForExtra && sx.art < minArtForExtra)) break;
                extraStacks.push(sx);
                remInf -= sx.inf;
                remCav -= sx.cav;
                remArt -= sx.art;
            }
            let reinfUnit = '步', reinfCount = remInf, excessCav = remCav;
            if (isPureHorde && ownInf === 0 && remCav > 0) {
                reinfUnit = '骑';
                reinfCount = remCav;
                excessCav = 0;
            }
            const idealMax = buildStack(cw + buf, cw + buf, t >= 7 ? cw : 0, true);
            const dmgInf = main.actI * dInf, dmgCav = main.actC * dCav, dmgArt = main.actA * dArtBack;
            const myDmg = dmgInf + dmgCav + dmgArt;
            const idealDmg = idealMax.actI * dInf + idealMax.actC * dCav + idealMax.actA * dArtBack;
            const pct = idealDmg > 0 && !main.cavPenForced && main.exposedArt === 0
                ? Math.min(100, Math.round((myDmg / idealDmg) * 100))
                : 0;
            const fireDmg = (main.actI * infF * (1 + infCa) + main.actC * cavF * (1 + cavCa) + main.actA * 0.5 * artF * (1 + artCa)) * discMult;
            const shockDmg = (main.actI * infS * (1 + infCa) + main.actC * cavS * (1 + cavCa) + main.actA * 0.5 * artS * (1 + artCa)) * shockTerrainMult * discMult;
            let excessCavReason = '';
            if (excessCav > 0) {
                const mainFront = main.inf + main.cav;
                if (mainFront < cw && rc < 1.0) excessCavReason = 'ratio';
                else if (dCav <= dInf) excessCavReason = 'inf_stronger';
                else if (rc < 1.0 && main.cav >= Math.floor(mainFront * safeRatio)) excessCavReason = 'ratio';
                else excessCavReason = 'full';
            }
            return {
                t, cw, tac, effTac, morale, discipline, terrain, isHorde, shockTerrainMult, supplyLimit, flank,
                infF, infS, cavF, cavS, artF, artS, buf, rc, safeRatio, dInf, dCav, dArtBack,
                ownInf, ownCav, ownArt, ownTotal: ownInf + ownCav + ownArt,
                main, extraStacks, reinfUnit, reinfCount, excessCav, excessCavReason, excessArt: remArt,
                ideal: idealFormula, idealMax,
                dmgInf, dmgCav, dmgArt, myDmg, idealDmg, pct, fireDmg, shockDmg
            };
        }

        function fmtSplitHalf(inf, cav, art, supplyLimit) {
            const info = splitBySupply(inf, cav, art, supplyLimit);
            if (info.parts <= 1) return null;
            return `行军分队（步/骑/炮）：${info.text}。接战前合兵，避免吃补给损耗。`;
        }

        function renderBattlefieldViz(a) {
            if (!armyBfFront || !armyBfBack) return;
            const cw = a.cw;
            const frontCells = [];
            const leftCav = Math.floor(a.main.actC / 2);
            const rightCav = a.main.actC - leftCav;
            const infCnt = a.main.actI;
            const usedF = infCnt + a.main.actC;
            const emptyFront = Math.max(0, cw - usedF);
            const exposedArt = a.main.exposedArt || 0;
            const frontOccupied = new Array(cw).fill(false);

            if (exposedArt > 0) {
                const leftPad = Math.floor((cw - exposedArt) / 2);
                for (let i = 0; i < cw; i++) {
                    const isExp = i >= leftPad && i < leftPad + exposedArt;
                    frontCells.push(el('div', {
                        cls: 'army-bf-cell ' + (isExp ? 'is-warn' : 'is-empty'),
                        title: isExp ? '⚠️ 炮兵裸露前排：承受 200% 双倍伤亡！' : '空位（会被包夹）'
                    }));
                }
            } else {
                const padL = Math.floor((cw - usedF) / 2);
                for (let i = 0; i < padL; i++) frontCells.push(el('div', {
                    cls: 'army-bf-cell is-empty',
                    title: '前排空位'
                }));
                for (let i = 0; i < leftCav; i++) {
                    frontOccupied[frontCells.length] = true;
                    frontCells.push(el('div', {
                        cls: 'army-bf-cell is-cav',
                        title: `左翼骑兵（侧翼射程 ±${a.flank} 格）`
                    }));
                }
                for (let i = 0; i < infCnt; i++) {
                    frontOccupied[frontCells.length] = true;
                    frontCells.push(el('div', {
                        cls: 'army-bf-cell is-inf',
                        title: '中军步兵主力线'
                    }));
                }
                for (let i = 0; i < rightCav; i++) {
                    frontOccupied[frontCells.length] = true;
                    frontCells.push(el('div', {
                        cls: 'army-bf-cell is-cav',
                        title: `右翼骑兵（侧翼射程 ±${a.flank} 格）`
                    }));
                }
                while (frontCells.length < cw) frontCells.push(el('div', {
                    cls: 'army-bf-cell is-empty',
                    title: '前排空位'
                }));
            }
            const backCells = [];
            const artCnt = exposedArt > 0 ? 0 : a.main.actA;
            const padB = Math.floor((cw - artCnt) / 2);
            for (let i = 0; i < cw; i++) {
                const isArt = i >= padB && i < padB + artCnt;
                const isUnshielded = isArt && !frontOccupied[i];
                backCells.push(el('div', {
                    cls: 'army-bf-cell ' + (isUnshielded ? 'is-warn' : (isArt ? 'is-art' : 'is-empty')),
                    title: isUnshielded
                        ? '⚠️ 后排无前排掩护：正前方为空位，易遭包夹或被拉上前排吃双倍伤亡！'
                        : (isArt ? '后排炮兵（50% 伤害投射 + 向前排传导一半防御点）' : '后排空闲炮位')
                }));
            }
            armyBfFront.style.gridTemplateColumns = `repeat(${cw},minmax(0,1fr))`;
            armyBfBack.style.gridTemplateColumns = `repeat(${cw},minmax(0,1fr))`;
            armyBfFront.replaceChildren(...frontCells);
            armyBfBack.replaceChildren(...backCells);
            armyBfTitle.textContent = `主力双排阵型预览（战场宽度 ${cw} 格 · 侧翼范围 ±${a.flank} 格）`;
            const bufActive = Math.max(0, (a.main.inf + a.main.cav) - usedF);
            const fStatus = exposedArt > 0
                ? `🚨 致命警告：0 步 0 骑，${exposedArt} 团炮兵已裸露前排吃 200% 双倍伤亡！`
                : (emptyFront > 0 ? `前排占 ${usedF}/${cw} 格（空 ${emptyFront} 格）` : `前排 ${cw}/${cw} 格满编（含 +${bufActive} 替补缓冲）`);
            const bStatus = a.t < 7
                ? '军科 7 级前无炮兵'
                : (a.main.unshieldedArt > 0 ? `⚠️ 后排 ${artCnt}/${cw} 炮（其中 ${a.main.unshieldedArt} 炮前方无步骑掩护）` : `后排炮位 ${artCnt}/${cw} 格`);
            armyBfFoot.replaceChildren(el('span', {
                css: exposedArt > 0 ? 'color:#FF7B72;font-weight:700;' : ''
            }, fStatus), el('span', {
                css: a.main.unshieldedArt > 0 ? 'color:#FFB340;font-weight:600;' : 'color:#8AE1FF;'
            }, bStatus));
        }

        function renderUnitsAndSiegePane(a) {
            if (!armyTechGroupBar || !armyUnitCards) return;
            armyTechGroupBar.replaceChildren(...Object.entries(UNIT_TECH_GROUPS).map(([gk, gv]) => el('button', {
                type: 'button',
                cls: 'calc-pill' + (armyTechGroup === gk ? ' is-active' : ''),
                on: {
                    click: () => {
                        armyTechGroup = gk;
                        saveArmyPref();
                        renderUnitsAndSiegePane(a);
                    }
                }
            }, gv.name)));
            const tg = UNIT_TECH_GROUPS[armyTechGroup] || UNIT_TECH_GROUPS.western;
            const pickTier = (arr, lv) => {
                let cur = arr[0], next = null;
                for (let i = 0; i < arr.length; i++) {
                    if (arr[i][0] <= lv) cur = arr[i];
                    else {
                        next = arr[i];
                        break;
                    }
                }
                return { cur, next };
            };
            const infU = pickTier(tg.inf, a.t);
            const cavU = pickTier(tg.cav, a.t);
            const artU = a.t >= 7 ? pickTier(ARTILLERY_UNITS, a.t) : null;
            armyUnitHeading.textContent = `${tg.name}科技组 · 军科 ${a.t} 级选兵建议`;
            armyTechGroupHint.textContent = tg.note;
            armyUnitCards.replaceChildren(el('div', {
                cls: 'army-unit-card is-inf'
            }, el('span', {
                cls: 'army-unit-meta'
            }, `步兵 · 军科 ${infU.cur[0]} 解锁` + (infU.next ? ` → 下阶 ${infU.next[0]} 级` : ' · 已满阶')), el('div', {
                cls: 'army-unit-name'
            }, infU.cur[1]), el('div', {
                cls: 'army-unit-desc'
            }, infU.cur[2] + ' 通用原则：15 级前优先士气/冲击防御，16 级起优先火力防御保护后排满炮。')), el('div', {
                cls: 'army-unit-card is-cav'
            }, el('span', {
                cls: 'army-unit-meta'
            }, `骑兵 · 军科 ${cavU.cur[0]} 解锁` + (cavU.next ? ` → 下阶 ${cavU.next[0]} 级` : ' · 已满阶')), el('div', {
                cls: 'army-unit-name'
            }, cavU.cur[1]), el('div', {
                cls: 'army-unit-desc'
            }, cavU.cur[2] + `（当前军科骑兵侧翼范围 ±${a.flank} 格，优先选高冲击点数）。`)), el('div', {
                cls: 'army-unit-card is-art'
            }, el('span', {
                cls: 'army-unit-meta'
            }, artU ? `炮兵 · 军科 ${artU.cur[0]} 解锁` + (artU.next ? ` → 下阶 ${artU.next[0]} 级` : ' · 已满阶') : '炮兵 · 军科 7 级解锁'), el('div', {
                cls: 'army-unit-name'
            }, artU ? artU.cur[1] : '尚未解锁炮兵'), el('div', {
                cls: 'army-unit-desc'
            }, artU ? `${artU.cur[2]} 【前排传导防御 ⌊防/2⌋：${artU.cur[3]}】` : '升至军科 7 级后解锁首阶围城臼炮，此前无需考虑炮兵。')));
            armyFortLevelBar.querySelectorAll('[data-fort-lv]').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.fortLv) === armyFortLv));
            if (armyNapoleonChk) armyNapoleonChk.checked = armyNapoleon;
            if (armySiegePolicyChk) armySiegePolicyChk.checked = armySiegePolicy;
            const maxBonus = 5 + (armyNapoleon ? 3 : 0) + (armySiegePolicy ? 2 : 0);
            const minSiegeTroops = armyFortLv * 3;
            const safeSiegeTroops = minSiegeTroops + (armyFortLv >= 6 ? 2 : 1);
            const fortDivisor = Math.floor(armyFortLv / 2) + 1;
            const tierNeeds = [];
            for (let b = 1; b <= maxBonus; b++) {
                const reqArt = b === 1 ? 1 : b * fortDivisor;
                tierNeeds.push({ b, reqArt });
            }
            let curBonus = 0;
            if (a.t >= 7) {
                tierNeeds.forEach((tn) => {
                    if (a.ownArt >= tn.reqArt) curBonus = tn.b;
                });
            }
            const maxArtNeed = tierNeeds[tierNeeds.length - 1].reqArt;
            const guardInf = Math.min(a.cw, Math.max(armyFortLv >= 4 ? 4 : 2, Math.ceil(maxArtNeed * 0.35)));
            const siegeInfNeed = Math.max(safeSiegeTroops - maxArtNeed, guardInf);
            const siegeCmd = `${siegeInfNeed} 步 / 0 骑 / ${maxArtNeed} 炮`;
            const isCapFort = armyFortLv % 2 === 1;
            const fortTag = isCapFort ? `${armyFortLv} 级首都堡` : `${armyFortLv} 级堡`;
            const sMsgs = [];
            const siegePool = a.ownInf + a.ownCav + (a.t >= 7 ? a.ownArt : 0);
            if (siegePool < minSiegeTroops) sMsgs.push(['is-danger', `满员合计 ${siegePool}k，距 ${fortTag}最低围城兵力 (${minSiegeTroops}k) 还差 ${minSiegeTroops-siegePool}k。炮兵档位仅表示潜在加成。`]);
            if (a.t < 7) {
                sMsgs.push(['is-tip', `🏰 攻打 ${fortTag}至少需 ${minSiegeTroops}k 兵（防月底损耗停进度请带 ${safeSiegeTroops}k 步兵）。当前军科 ${a.t} 级尚未解锁炮兵。`]);
            } else {
                sMsgs.push([curBonus >= maxBonus ? 'is-ok' : 'is-tip', `🏰 目标 ${fortTag}（系数 ×${fortDivisor}）：最低围城兵力 ${minSiegeTroops}k（防损耗建议 ≥${safeSiegeTroops}k）；手头 ${a.ownArt} 满员炮团可得 +${curBonus} 围城骰点（满上限 +${maxBonus} 需 ${maxArtNeed} 炮）。`]);
                sMsgs.push(['', `🎯 独立满加成拆堡队推荐：${siegeCmd}（共 ${siegeInfNeed+maxArtNeed}k，兼顾防损耗停进度与基础护炮；旁边放满编主力防敌军解围）。`]);
            }
            armySiegeSummary.replaceChildren(...sMsgs.map(([c, txt]) => el('div', {
                cls: 'army-diag-item' + (c ? ` ${c}` : '')
            }, txt)));
            armySiegeTiers.className = 'army-siege-tiers' + (maxBonus > 5 ? ' is-8' : '');
            armySiegeTiers.replaceChildren(...tierNeeds.map((tn) => {
                const hit = a.t >= 7 && a.ownArt >= tn.reqArt;
                const isCur = a.t >= 7 && curBonus === tn.b;
                return el('div', {
                    cls: 'army-siege-tier' + (isCur ? ' is-cur' : (hit ? ' is-hit' : ''))
                }, el('span', {
                    cls: 'army-siege-b'
                }, `+${tn.b} 围城`), el('span', {
                    cls: 'army-siege-n'
                }, `需 ${tn.reqArt} 炮`));
            }));
        }

        function renderArmyCompWorkbench(scrollActiveRow = false) {
            const opts = getArmyFormulaOpts();
            const a = allocateOwnedTroops(armyTech, armyOwnInf, armyOwnCav, armyOwnArt, opts);
            armyTech = a.t;
            armyTechBadge.textContent = `军科 ${a.t} · 宽${a.cw}`;
            if (Number(armyTechSlider.value) !== a.t) armyTechSlider.value = String(a.t);
            armyTechDecBtn.disabled = a.t <= 1;
            armyTechIncBtn.disabled = a.t >= 32;
            if (Number(armyOwnInfInput.value) !== armyOwnInf) armyOwnInfInput.value = String(armyOwnInf);
            if (Number(armyOwnCavInput.value) !== armyOwnCav) armyOwnCavInput.value = String(armyOwnCav);
            if (Number(armyOwnArtInput.value) !== armyOwnArt) armyOwnArtInput.value = String(armyOwnArt);
            if (Number(armyInfCaInput.value) !== armyInfCa) armyInfCaInput.value = String(armyInfCa);
            if (Number(armyCavCaInput.value) !== armyCavCa) armyCavCaInput.value = String(armyCavCa);
            if (Number(armyArtCaInput.value) !== armyArtCa) armyArtCaInput.value = String(armyArtCa);
            if (armyRatioCustomInput && Number(armyRatioCustomInput.value) !== armyRatioPct) armyRatioCustomInput.value = String(armyRatioPct);
            if (armyDiscInput && Number(armyDiscInput.value) !== armyDiscipline) armyDiscInput.value = String(armyDiscipline);
            if (armySupplyInput && Number(armySupplyInput.value) !== armySupplyLimit) armySupplyInput.value = String(armySupplyLimit);
            armyFlatTerrainChk.checked = armyFlatTerrain;
            armyMilestoneBar.querySelectorAll('[data-army-tech]').forEach((b) => {
                const bt = Number(b.dataset.armyTech);
                b.classList.toggle('is-active', bt === a.t || (bt === 26 && a.t >= 26));
            });
            armyStrategyBar.querySelectorAll('[data-army-mode]').forEach((b) => b.classList.toggle('is-active', b.dataset.armyMode === armyMode));
            armyRatioBar.querySelectorAll('[data-army-ratio]').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.armyRatio) === armyRatioPct));
            if (armyTerrainBar) armyTerrainBar.querySelectorAll('[data-army-terrain]').forEach((b) => b.classList.toggle('is-active', b.dataset.armyTerrain === armyTerrain));
            armyTableModeBar.querySelectorAll('[data-army-tmode]').forEach((b) => b.classList.toggle('is-active', b.dataset.armyTmode === armyTableMode));
            armyPresetBar.querySelectorAll('[data-army-preset]').forEach((b) => {
                const p = ARMY_PRESETS[b.dataset.armyPreset];
                const match = p && p.ratioPct === armyRatioPct && p.infCa === armyInfCa && p.cavCa === armyCavCa && p.artCa === armyArtCa && p.flatTerrain === armyFlatTerrain;
                b.classList.toggle('is-active', Boolean(match));
            });
            const leadPhase = a.fireDmg >= a.shockDmg ? '火力主导 · 选高火力将' : '冲击主导 · 选高冲击将';
            const terrainLbl = a.terrain === 'mountain' ? '山地(攻-2)' : (a.terrain === 'rough' ? '丘陵林地(攻-1)' : '平地');
            armyKpiStrip.replaceChildren(el('div', {
                cls: 'army-kpi-card'
            }, el('span', {
                cls: 'army-kpi-lbl'
            }, '战宽 / 有效战术 / 士气'), el('span', {
                cls: 'army-kpi-val is-green'
            }, `${a.cw} 格 · 战术 ${a.effTac.toFixed(2)}`), el('span', {
                cls: 'army-kpi-sub'
            }, `基础士气 ${a.morale.toFixed(1)} · 侧翼 ±${a.flank} 格`)), el('div', {
                cls: 'army-kpi-card'
            }, el('span', {
                cls: 'army-kpi-lbl'
            }, '步兵单团系数'), el('span', {
                cls: 'army-kpi-val'
            }, `火 ${a.infF.toFixed(2)} / 冲 ${a.infS.toFixed(2)}`), el('span', {
                cls: 'army-kpi-sub'
            }, `加权输出 ${a.dInf.toFixed(2)}`)), el('div', {
                cls: 'army-kpi-card'
            }, el('span', {
                cls: 'army-kpi-lbl'
            }, '骑兵单团系数'), el('span', {
                cls: 'army-kpi-val is-gold'
            }, `火 ${a.cavF.toFixed(2)} / 冲 ${a.cavS.toFixed(2)}`), el('span', {
                cls: 'army-kpi-sub'
            }, `加权输出 ${a.dCav.toFixed(2)}${a.isHorde?(a.terrain==='flat'?' (平地+25%)':' (非平-25%)'):''}`)), el('div', {
                cls: 'army-kpi-card'
            }, el('span', {
                cls: 'army-kpi-lbl'
            }, '炮兵后排系数'), el('span', {
                cls: 'army-kpi-val is-cyan'
            }, a.t >= 7 ? `火 ${a.artF.toFixed(2)} / 冲 ${a.artS.toFixed(2)}` : '7 级解锁'), el('span', {
                cls: 'army-kpi-sub'
            }, a.t >= 7 ? `后排50%输出 ${a.dArtBack.toFixed(2)} · 补给 ${a.supplyLimit}k` : `${terrainLbl} · 补给 ${a.supplyLimit}k`)));
            armyMeterTitle.textContent = a.ownTotal === 0 ? '请在左侧输入你现有的步兵、骑兵、炮兵数量' : `手头共 ${a.ownTotal}k 兵（${a.ownInf}步/${a.ownCav}骑/${a.ownArt}炮 · 训练度 ${a.discipline}% · ${terrainLbl}）· 主力评分占比`;
            armyMeterPct.textContent = a.main.exposedArt > 0 ? '裸炮' : (a.main.cavPenForced ? '超限' : `${a.pct}%`);
            armyMeterPct.className = 'army-meter-pct' + (a.pct < 60 ? ' is-low' : (a.pct < 85 ? ' is-mid' : ''));
            armyMeterFill.style.width = `${a.pct}%`;
            const totD = a.myDmg || 1;
            const pInf = a.myDmg > 0 ? Math.round((a.dmgInf / totD) * 100) : 0;
            const pCav = a.myDmg > 0 ? Math.min(100 - pInf, Math.round((a.dmgCav / totD) * 100)) : 0;
            const pArt = a.myDmg > 0 ? Math.max(0, 100 - pInf - pCav) : 0;
            armyBarInf.style.width = `${pInf}%`;
            armyBarCav.style.width = `${pCav}%`;
            armyBarArt.style.width = `${pArt}%`;
            armyDmgLegend.replaceChildren(el('span', null, '双阶段输出占比：'), el('span', null, '■ ', el('b', {
                css: 'color:#32D74B;'
            }, `步兵 ${pInf}%`)), el('span', null, '■ ', el('b', {
                css: 'color:#FF9F0A;'
            }, `骑兵 ${pCav}%`)), el('span', null, '■ ', el('b', {
                css: 'color:#64D2FF;'
            }, `炮兵 ${pArt}%`)), el('span', {
                css: 'margin-left:auto;color:#FFE08A;'
            }, leadPhase));
            renderBattlefieldViz(a);
            const myEcon = calcArmyEcon(a.ownInf, a.ownCav, a.t >= 7 ? a.ownArt : 0, a.t);
            const needInf = Math.max(0, a.ideal.inf - a.ownInf);
            const needCav = Math.max(0, a.ideal.cav - a.ownCav);
            const needArt = Math.max(0, a.ideal.art - a.ownArt);
            const gapTotalK = needInf + needCav + needArt;
            const gapEcon = calcArmyEcon(needInf, needCav, needArt, a.t);
            const idealEcon = calcArmyEcon(a.ideal.inf, a.ideal.cav, a.ideal.art, a.t);
            const gapParts = [];
            if (needInf > 0) gapParts.push(`+${needInf}步`);
            if (needCav > 0) gapParts.push(`+${needCav}骑`);
            if (needArt > 0) gapParts.push(`+${needArt}炮`);
            const gainIfFill = (a.myDmg > 0 && a.ideal.totalDmg > a.myDmg) ? Math.round(((a.ideal.totalDmg - a.myDmg) / a.myDmg) * 100) : 0;
            const modeLabel = armyMode === 'budget' ? '省钱满编' : (armyMode === 'maxdps' ? '极限满编' : '标准满编');
            armyEconGrid.replaceChildren(el('div', {
                cls: 'army-econ-card'
            }, el('span', {
                cls: 'army-econ-lbl'
            }, '现有全军招募 / 满维护估算'), el('div', {
                cls: 'army-econ-val'
            }, `${myEcon.maint.toFixed(1)} 金币/月`), el('span', {
                cls: 'army-econ-sub'
            }, `总募兵成本 ${myEcon.recruit} 金（未计减免与超上限惩罚）`)), el('div', {
                cls: 'army-econ-card ' + (gapTotalK > 0 ? 'is-gap' : 'is-ok')
            }, el('div', {
                cls: 'army-econ-top'
            }, el('span', {
                cls: 'army-econ-lbl'
            }, `距「${modeLabel}」缺口`), gapTotalK > 0 && el('button', {
                type: 'button',
                cls: 'tool-btn is-orange',
                css: 'padding:0.12rem 0.44rem;font-size:10.6px;',
                on: {
                    click: () => {
                        armyOwnInf += needInf;
                        armyOwnCav += needCav;
                        armyOwnArt += needArt;
                        saveArmyPref();
                        renderArmyCompWorkbench(false);
                        showToast(`已按缺口补齐：${gapParts.join(' ')}`);
                    }
                }
            }, '一键补齐')), el('div', {
                cls: 'army-econ-val'
            }, gapTotalK > 0 ? gapParts.join(' / ') : '已达标 ✓'), el('span', {
                cls: 'army-econ-sub'
            }, gapTotalK > 0 ? `需 ${gapEcon.recruit} 金 + ${gapTotalK}k 人力（月维护 +${gapEcon.maint.toFixed(1)}）` : `当前兵力已覆盖 ${a.ideal.inf}/${a.ideal.cav}/${a.ideal.art}`)), el('div', {
                cls: 'army-econ-card'
            }, el('span', {
                cls: 'army-econ-lbl'
            }, `${modeLabel}参考 (${a.ideal.inf}/${a.ideal.cav}/${a.ideal.art})`), el('div', {
                cls: 'army-econ-val',
                css: 'color:#8AE1FF;'
            }, `${idealEcon.maint.toFixed(1)} 金币/月`), el('span', {
                cls: 'army-econ-sub'
            }, gainIfFill > 0 ? `目标模板评分高出 +${gainIfFill}% · 补给上限 ${a.supplyLimit}k` : `总募兵 ${idealEcon.recruit} 金 · 行军 ${a.ideal.splitTxt}`)));
            const squads = [];
            const copyParts = [];
            if (a.ownTotal === 0) {
                squads.push({
                    cls: 'is-reinf',
                    badge: '等待输入兵力',
                    total: '0k',
                    comp: '先填左侧的步 / 骑 / 炮数量',
                    desc: '填完你游戏里现有的军队数，系统会自动帮你拆分成「多主力决战团 + 邻省添油队 + 独立攻城/避坑拆出队」，或者点左侧「填满编」看标准答案！'
                });
            } else {
                const allMains = [a.main, ...a.extraStacks].filter((v) => v.inf + v.cav > 0 || v.exposedArt > 0);
                const sameKey = (s) => `${s.inf}/${s.cav}/${s.art}/${s.exposedArt||0}`;
                const groupedMains = [];
                allMains.forEach((st) => {
                    const k = sameKey(st);
                    const found = groupedMains.find((g) => g.k === k);
                    if (found) found.count++;
                    else groupedMains.push({ k, st, count: 1 });
                });
                groupedMains.forEach((gm, gi) => {
                    const st = gm.st;
                    const sTot = st.inf + st.cav + st.art;
                    const sFront = st.inf + st.cav;
                    const rh = st.ratioHealth || evaluateCavRatioHealth(st.inf, st.cav, a.rc);
                    const cavPct = rh.startPct;
                    const cavStressTxt = st.cav > 0 && a.rc < 1.0 ? `（战中步损后约 ${rh.midPct}% / 上限 ${Math.round(a.rc*100)}%）` : '';
                    const mSplit = fmtSplitHalf(st.inf, st.cav, st.art, a.supplyLimit);
                    const isPrimary = gi === 0;
                    const badgeTxt = st.exposedArt > 0
                        ? '🚨 严禁接敌 · 纯炮兵无前排'
                        : (gm.count > 1 ? `第 1 梯队 · ${gm.count} 支主力决战团` : (isPrimary ? (allMains.length > 1 ? '第 1 梯队 · 主力决战 1 团' : '第 1 梯队 · 主力决战团（先手接敌）') : `第 1 梯队 · 副主力决战 ${gi+1} 团`));
                    const compTxt = gm.count > 1 ? `${gm.count} 队 × (${st.inf} 步 / ${st.cav} 骑 / ${st.art} 炮)` : `${st.inf} 步 / ${st.cav} 骑 / ${st.art} 炮`;
                    const isWarnCard = st.cavPenForced || sFront === 0 || st.unshieldedArt > 0 || rh.status !== 'ok';
                    squads.push({
                        cls: isWarnCard ? 'is-warn' : 'is-main',
                        badge: badgeTxt,
                        total: gm.count > 1 ? `每队 ${sTot}k · 共 ${sTot*gm.count}k` : `共 ${sTot}k 人`,
                        comp: compTxt,
                        desc: sFront === 0
                            ? `⚠️ 你现在 0 步 0 骑但有 ${st.art} 团炮兵！绝不可拿纯炮接敌，炮兵落入前排会吃 200% 双倍伤亡瞬间蒸发，务必先补足前排步兵。`
                            : (gm.count > 1
                                ? `你的兵力足够同时运转 ${gm.count} 支完整主力！可多线开战或轮换接敌；每支步骑合计 ${sFront} 团（骑占比 ${cavPct}%${cavStressTxt}），后排 ${st.art} 炮齐射。`
                                : `步骑共 ${sFront} 团，骑占比 ${cavPct}%${cavStressTxt}。首排部署 ${st.actI+st.actC}/${a.cw} 团，替补 ${sFront-st.actI-st.actC} 团，后排 ${st.art} 团炮兵${st.unshieldedArt>0?`（其中 ${st.unshieldedArt} 炮无前排掩护！）`:''}。`),
                        split: sFront === 0 ? '' : (mSplit || (sTot > 0 ? `整队推进（${sTot}k ≤ 省份补给 ${a.supplyLimit}k），避开山地与严冬损耗。` : ''))
                    });
                    copyParts.push(gm.count > 1 ? `主力×${gm.count}队(${st.inf}步/${st.cav}骑/${st.art}炮)` : `主力${gi+1}团 ${st.inf}步/${st.cav}骑/${st.art}炮`);
                });
                if (a.reinfCount > 0) {
                    const waveTarget = Math.max(8, Math.round(a.cw / 2));
                    const waves = Math.max(1, Math.round(a.reinfCount / waveTarget));
                    const waveStr = wavesText(a.reinfCount, waves, a.reinfUnit);
                    squads.push({
                        cls: 'is-reinf',
                        badge: '第 2 梯队 · 邻省添油预备队',
                        total: `共 ${a.reinfCount}k 人`,
                        comp: waveStr,
                        desc: `千万别第 1 天一起塞进战场白掉士气！把这 ${a.reinfCount} 团纯${a.reinfUnit}兵停在旁边省，根据士气、前排人数和预计抵达日分批增援。`
                    });
                    copyParts.push(`添油队 ${waveStr}`);
                }
                if (a.excessArt > 0) {
                    const preTech7 = a.t < 7;
                    squads.push({
                        cls: preTech7 ? 'is-warn' : 'is-siege',
                        badge: preTech7 ? '尚未解锁炮兵' : '独立围城拆堡炮队',
                        total: `剩余 ${a.excessArt} 个炮兵团`,
                        comp: `${a.excessArt} 炮（留在主力外）`,
                        desc: preTech7
                            ? `军科 7 级才会解锁炮兵！当前军科 ${a.t} 级还造不了炮，可以把炮兵数量调回 0。`
                            : `战场后排最多只站得下 ${a.cw} 门炮，多出的 ${a.excessArt} 门放主力里不会开火！拆出去配少量步兵专门去拆敌方城堡（详见「选兵 & 拆堡炮表」）。`
                    });
                    copyParts.push(`剩余${a.excessArt}炮(${preTech7?'未解锁，不计入编队':'单独拆堡'})`);
                }
                if (a.excessCav > 0) {
                    const isRatio = a.excessCavReason === 'ratio' && a.ownCav > (a.ownInf + a.ownCav) * a.safeRatio + 1e-9;
                    const isInfBetter = a.excessCavReason === 'inf_stronger';
                    const needInfForAllCav = isRatio ? Math.max(0, Math.ceil((a.ownCav * (1 - a.safeRatio)) / a.safeRatio - 1e-9) - a.ownInf) : 0;
                    squads.push({
                        cls: isRatio ? 'is-warn' : 'is-siege',
                        badge: isRatio ? '⚠️ 骑兵超过战中安全线' : (isInfBetter ? '多余骑兵（建议踩地/解散）' : '后方机动踩地骑兵'),
                        total: `拆出 ${a.excessCav} 骑`,
                        comp: `${a.excessCav} 骑（别混进主力）`,
                        desc: isRatio
                            ? `若把这 ${a.excessCav} 骑塞进主力，战中步兵先减员 30% 时骑兵占比会突破 ${Math.round(a.rc*100)}% 上限触发战术惩罚！想全上阵需再补至少 ${needInfForAllCav} 团步兵，或解散换步兵。`
                            : (isInfBetter
                                ? `军科 ${a.t} 级在当前加成与地形下，步兵评分 (${a.dInf.toFixed(2)}) 已超过骑兵 (${a.dCav.toFixed(2)})！把这 ${a.excessCav} 骑拿去后方快速踩无堡地块，或解散省维护。`
                                : `主力前排已经填满 ${a.cw} 格，多出的 ${a.excessCav} 骑可单独拆出去绕后快速地毯式占领敌方无堡省份！`)
                    });
                    copyParts.push(`拆出${a.excessCav}骑`);
                }
            }
            armySquadGrid.replaceChildren(...squads.map((sq) => el('div', {
                cls: `army-squad-card ${sq.cls}`
            }, el('div', {
                cls: 'army-squad-head'
            }, el('span', {
                cls: 'army-squad-badge'
            }, sq.badge), el('span', {
                cls: 'army-squad-total'
            }, sq.total)), el('div', {
                cls: 'army-squad-comp'
            }, sq.comp), el('div', {
                cls: 'army-squad-desc'
            }, sq.desc), sq.split && el('div', {
                cls: 'army-squad-split'
            }, `🚶 ${sq.split}`))));
            const diags = [];
            if (a.ownTotal > 0) {
                const mFront = a.main.inf + a.main.cav;
                if (a.main.exposedArt > 0) {
                    diags.push(['is-danger', `🚨 致命裸炮警告：当前 0 步 0 骑，${a.main.exposedArt} 团炮兵开战即落入前排承受 200% 双倍伤亡！请立刻先补步兵。`]);
                } else if (a.main.cavPenForced) {
                    diags.push(['is-danger', '🚨 严重警告：你现在只有骑兵没有步兵！若骑兵比例上限低于 100%，超出部分会直接削弱骑兵军事战术。']);
                } else if (mFront < a.cw) {
                    const lackF = a.cw - mFront;
                    diags.push(['is-danger', `📌 优先补兵：你的前排还没填满 ${a.cw} 格战场宽度（还差 ${lackF} 团步兵）！步骑合计建议 ${a.cw+a.buf} 团（含 ${a.buf} 团替补）。`]);
                } else if (a.main.art > 0 && mFront < a.cw + a.buf) {
                    diags.push(['is-tip', `🛡️ 保炮提醒：你的前排刚好 ${mFront} 团，缺少替补缓冲！建议再补 ${a.cw+a.buf-mFront} 团步兵，防止前排掉血后让后排炮兵顶上前排白死。`]);
                }
                if (a.main.unshieldedArt > 0) {
                    diags.push(['is-danger', `⚠️ 炮兵缺护告警：前排仅 ${a.main.actI+a.main.actC} 团，但后排展开了 ${a.main.actA} 炮，有 ${a.main.unshieldedArt} 炮正前方无步骑掩护！一旦被侧翼压制或前排崩溃，炮兵将直接顶上前排吃 200% 伤亡。`]);
                }
                if (a.main.ratioHealth && a.main.ratioHealth.status === 'risk_mid') {
                    diags.push(['is-tip', `⚖️ 步骑比承压预警：主力开战骑兵占比 ${a.main.ratioHealth.startPct}% 合规，但模拟步兵先减员 30% 后将升至 ${a.main.ratioHealth.midPct}%（超过 ${Math.round(a.rc*100)}% 上限）！建议将骑兵控制在 ${a.main.ratioHealth.safeMaxCav} 团以内或多配替补步兵。`]);
                }
                if (a.isHorde && a.terrain !== 'flat') {
                    diags.push(['is-danger', `⛰️ 游牧地形惩罚：当前选择了「${terrainLbl}」，草原游牧在非平地会承受 -25% 冲击伤害惩罚！请尽量把决战拉回平原/草原。`]);
                }
                if (a.t >= 13 && a.main.art < a.cw && mFront >= a.cw) {
                    const lackA = a.cw - a.main.art;
                    const gainPct = a.myDmg > 0 ? Math.round(((lackA * a.dArtBack) / a.myDmg) * 100) : 0;
                    diags.push(['is-tip', `后排空 ${lackA} 格。补到 ${a.cw} 团炮兵，双阶段模型评分约增加 +${gainPct}%，另需评估财政维护费。`]);
                } else if (a.t >= 7 && a.t <= 12 && a.main.art === 0) {
                    diags.push(['is-tip', `🏰 拆堡建议：军科 ${a.t} 级已解锁炮兵，虽然野战伤害尚低不需满炮，但建议造 1~4 门炮专门加速拆敌方城堡。`]);
                }
                if (diags.length === 0) {
                    diags.push(['is-ok', `主力评分为军科 ${a.t} 级参考值的 ${a.pct}%（训练度 ${a.discipline}% · 有效战术 ${a.effTac.toFixed(2)}）。接战前请确认全团满员与满士气。`]);
                }
                if (TECH_SPIKE_NOTES[a.t]) diags.push(['', TECH_SPIKE_NOTES[a.t]]);
            }
            armyDiagList.replaceChildren(...diags.map(([cls, txt]) => el('div', {
                cls: 'army-diag-item' + (cls ? ` ${cls}` : '')
            }, txt)));
            const chipSpecs = [];
            if (gapTotalK > 0) {
                const mpNeed = Math.max(1, gapTotalK);
                const cashNeed = Math.max(100, Math.ceil(gapEcon.recruit / 50) * 50);
                chipSpecs.push({
                    cmd: `manpower ${mpNeed}`,
                    lbl: `精准补${mpNeed}k人力`,
                    note: `按当前缺口精准补充 ${mpNeed}k 人力`,
                    gap: true
                });
                chipSpecs.push({
                    cmd: `cash ${cashNeed}`,
                    lbl: `精准补${cashNeed}金`,
                    note: `按当前缺口精准补充 ${cashNeed} 募兵资金`,
                    gap: true
                });
            } else {
                chipSpecs.push({
                    cmd: 'manpower 100',
                    lbl: '补10万人力',
                    note: '补充 10 万人力用于扩军'
                });
                chipSpecs.push({
                    cmd: 'cash 10000',
                    lbl: '补1万金币',
                    note: '补充 10000 金币铺满炮兵'
                });
            }
            chipSpecs.push({
                cmd: 'mil 999',
                lbl: '补军点',
                note: '补充军事点数抢升军科'
            }, {
                cmd: 'leader 6 6 6 6',
                lbl: '刷神将',
                note: '刷出 6/6/6/6 极品陆军将领'
            }, {
                cmd: 'army_drill 100',
                lbl: '满操练',
                note: '拉满全军 100 操练度 (+10%伤/-25%承伤)'
            }, {
                cmd: 'army_professionalism 100',
                lbl: '满职业度',
                note: '拉满陆军职业度 (+10%火冲伤/+20%围城)'
            });
            armyCmdChips.replaceChildren(...chipSpecs.map((cs) => el('button', {
                type: 'button',
                cls: 'army-cmd-chip' + (cs.gap ? ' is-gap-chip' : ''),
                data: {
                    armyCmd: cs.cmd,
                    armyNote: cs.note
                }
            }, `${cs.cmd} `, el('span', null, cs.lbl))));
            currentArmyPlanCopyText = `EU4 军科 ${a.t}（战宽 ${a.cw}·${modeLabel}·训练度${a.discipline}%·补给${a.supplyLimit}k）现有 ${a.ownInf}步/${a.ownCav}骑/${a.ownArt}炮 智能分配：${copyParts.join(' | ')}（${a.main.exposedArt>0?'纯炮裸露前排':(a.main.cavPenForced?'骑兵超限，暂不评分':'参考评分 '+a.pct+'%')}，满维护约 ${myEcon.maint.toFixed(1)} 金/月）`;
            armyPaneDirty.result = false;
            armyPaneDirty.units = true;
            armyPaneDirty.table = true;
            if (currentArmyView === 'units') {
                renderUnitsAndSiegePane(a);
                armyPaneDirty.units = false;
            }
            if (currentArmyView === 'table') {
                renderArmyTablePane(a, opts, modeLabel, scrollActiveRow);
                armyPaneDirty.table = false;
            }
        }
        function renderArmyTablePane(a, opts, modeLabel, scrollActiveRow = false) {
            if (armyTableHint) armyTableHint.textContent = `点击任意一行立即切换左侧军科（当前策略：${modeLabel} · ★ 为推荐关注的军科）`;
            const techList = armyTableMode === 'all32' ? Array.from({
                length: 32
            }, (_, i) => i + 1) : KEY_TECH_ROWS;
            let activeTr = null;
            armyTableBody.replaceChildren(...techList.map((lv) => {
                const rowR = computeArmyFormula(lv, opts);
                const rowEc = calcArmyEcon(rowR.inf, rowR.cav, rowR.art, lv);
                const isCur = lv === a.t;
                const tr = el('tr', {
                    cls: (isCur ? 'is-active-row' : '') + (SPIKE_TECH_SET.has(lv) ? ' is-spike-row' : ''),
                    data: {
                        rowTech: String(lv)
                    }
                }, el('td', null, `军科 ${lv}`), el('td', {
                    cls: 'army-col-mono'
                }, `${rowR.cw} 格`), el('td', {
                    cls: 'army-col-mono army-col-std'
                }, `${rowR.inf} 步 / ${rowR.cav} 骑 / ${rowR.art} 炮`), el('td', {
                    cls: 'army-col-reinf'
                }, rowR.splitTxt), el('td', {
                    cls: 'army-col-mono army-col-max'
                }, `${rowEc.maint.toFixed(1)} 金/月`), el('td', {
                    css: 'white-space:normal;min-width:190px;'
                }, getPlainTechTip(rowR)));
                if (isCur) activeTr = tr;
                return tr;
            }));
            if (scrollActiveRow && activeTr) activeTr.scrollIntoView({
                block: 'nearest'
            });
        }

        function openArmyCompModal(preferredTech = null, triggerEl = openArmyCompBtn) {
            if (preferredTech !== null && Number(preferredTech) >= 1 && Number(preferredTech) <= 32) {
                armyTech = Number(preferredTech);
                saveArmyPref();
                if (typeof switchCompDomain === 'function') switchCompDomain('land', true);
            }
            if (globalLinkEnabled && globalTag && TAG_TO_TECH_GROUP[globalTag]) {
                armyTechGroup = TAG_TO_TECH_GROUP[globalTag];
            }
            switchArmyView('result');
            renderArmyCompWorkbench(false);
            if (typeof renderNavyCompWorkbench === 'function' && compDomain === 'navy') renderNavyCompWorkbench(false);
            openModal('armyCompModalOverlay', triggerEl);
            const curRow = (compDomain === 'navy' && navyTableBody ? navyTableBody : armyTableBody).querySelector('.is-active-row');
            if (curRow) curRow.scrollIntoView({
                block: 'nearest'
            });
        }
        const clampOwn = (v) => Math.max(0, Math.min(999, Math.round(Number(v) || 0)));
        on(openArmyCompBtn, 'click', () => openArmyCompModal(null, openArmyCompBtn));
        on(wikiJumpArmyCompBtn, 'click', () => {
            if (compStyle === 'budget') {
                armyMode = 'budget';
            } else if (compStyle === 'cav') {
                armyMode = 'standard';
                armyRatioPct = Math.max(armyRatioPct, 60);
                armyCavCa = Math.max(armyCavCa, 35);
            } else {
                armyMode = 'standard';
            }
            openArmyCompModal(compTech, wikiJumpArmyCompBtn);
        });
        on(armyGoCombatGuideBtn, 'click', () => openWikiModal('wiki_damage_formula', armyGoCombatGuideBtn));
        on(armySyncIdeaBtn, 'click', () => {
            const readMod = (obj, key, rx) => {
                if (obj && obj.mods && typeof obj.mods[key] === 'number') return obj.mods[key];
                if (rx && obj && obj.eff) {
                    const m = String(obj.eff).match(rx);
                    if (m) return Number(m[1]) || 0;
                }
                return 0;
            };
            const activePols = (typeof getUnlockedPolicies === 'function' && enabledPolicies && enabledPolicies.size)
                ? getUnlockedPolicies().filter((p) => enabledPolicies.has(p.id))
                : [];
            if (typeof compDomain !== 'undefined' && compDomain === 'navy') {
                let hCa = 0, gCa = 0, dur = 0, wMod = 0;
                if (Array.isArray(selectedIdeas) && typeof IDEA_GROUP_BY_ID === 'object') {
                    selectedIdeas.forEach((id) => {
                        const g = IDEA_GROUP_BY_ID[id];
                        if (!g || !g.mods) return;
                        hCa += g.mods.heavy || 0;
                        gCa += g.mods.galley || 0;
                        dur += g.mods.dur || 0;
                        wMod += g.mods.width || 0;
                    });
                    activePols.forEach((pol) => {
                        hCa += readMod(pol, 'heavy', /重(?:型)?船(?:只)?作战能力\s*([+-]?[0-9.]+)%/);
                        gCa += readMod(pol, 'galley', /桨帆船作战能力\s*([+-]?[0-9.]+)%/);
                        dur += readMod(pol, 'dur', /船只耐久度?\s*([+-]?[0-9.]+)%/);
                        wMod += readMod(pol, 'width', /(?:全局)?海军(?:接战|交战)宽度\s*([+-]?[0-9.]+)%/);
                    });
                }
                navyHeavyCa = Math.max(-50, Math.min(200, Math.round(hCa)));
                navyGalleyCa = Math.max(-50, Math.min(200, Math.round(gCa)));
                navyDur = Math.max(-20, Math.min(100, Math.round(dur)));
                navyWidthMod = Math.max(-30, Math.min(100, Math.round(wMod)));
                const nAdv = $('navyAdvDetails');
                if (nAdv) nAdv.open = true;
                saveNavyPref();
                renderNavyCompWorkbench(false);
                showToast(`已同步理念政策海战加成：重船 +${navyHeavyCa}% / 桨帆 +${navyGalleyCa}% / 耐久 +${navyDur}% / 战宽 +${navyWidthMod}%`);
                return;
            }
            let iCa = 0, cCa = 0, aCa = 0, discAdd = 0, cavRatioAdd = 0, siegeMaxAdd = 0;
            if (Array.isArray(selectedIdeas) && typeof IDEA_GROUP_BY_ID === 'object') {
                selectedIdeas.forEach((id) => {
                    const g = IDEA_GROUP_BY_ID[id];
                    if (g && g.mods) {
                        iCa += g.mods.infCa || 0;
                        cCa += g.mods.cavCa || 0;
                        aCa += g.mods.artCa || 0;
                        discAdd += g.mods.disc || 0;
                        cavRatioAdd += g.mods.cavRatio || 0;
                    }
                });
                activePols.forEach((p) => {
                    iCa += readMod(p, 'infCa');
                    cCa += readMod(p, 'cavCa');
                    aCa += readMod(p, 'artCa');
                    discAdd += readMod(p, 'disc');
                    cavRatioAdd += readMod(p, 'cavRatio', /骑兵比例(?:上限)?\s*([+-]?[0-9.]+)%/);
                    siegeMaxAdd += readMod(p, 'siegeMax');
                });
            }
            armyInfCa = Math.max(-50, Math.min(200, Math.round(iCa)));
            armyCavCa = Math.max(-50, Math.min(200, Math.round(cCa)));
            armyArtCa = Math.max(-50, Math.min(200, Math.round(aCa)));
            armyDiscipline = Math.max(80, Math.min(160, Number((100 + discAdd).toFixed(1))));
            if (cavRatioAdd > 0) armyRatioPct = Math.min(100, Math.max(armyRatioPct, 50 + Math.round(cavRatioAdd)));
            armySiegePolicy = siegeMaxAdd >= 2;
            const adv = $('armyAdvDetails');
            if (adv) adv.open = true;
            saveArmyPref();
            renderArmyCompWorkbench(false);
            showToast(`已同步理念政策战力：步 +${armyInfCa}% / 骑 +${armyCavCa}% / 炮 +${armyArtCa}% / 训练度 ${armyDiscipline}%${cavRatioAdd?` / 步骑上限 ${armyRatioPct}%`:''}`);
        });
        on(armyTechSlider, 'input', () => {
            armyTech = Number(armyTechSlider.value) || 16;
            saveArmyPref();
            scheduleArmyRender(true);
        });
        on(armyTechDecBtn, 'click', () => {
            if (armyTech > 1) {
                armyTech -= 1;
                saveArmyPref();
                renderArmyCompWorkbench(true);
            }
        });
        on(armyTechIncBtn, 'click', () => {
            if (armyTech < 32) {
                armyTech += 1;
                saveArmyPref();
                renderArmyCompWorkbench(true);
            }
        });
        on(armyMilestoneBar, 'click', (e) => {
            const b = e.target.closest('[data-army-tech]');
            if (b) {
                armyTech = Number(b.dataset.armyTech) || 16;
                saveArmyPref();
                renderArmyCompWorkbench(true);
            }
        });
        on(armyStrategyBar, 'click', (e) => {
            const b = e.target.closest('[data-army-mode]');
            if (b) {
                armyMode = b.dataset.armyMode;
                saveArmyPref();
                renderArmyCompWorkbench(false);
            }
        });
        on(armyOwnInfInput, 'input', () => {
            armyOwnInf = clampOwn(armyOwnInfInput.value);
            saveArmyPref();
            scheduleArmyRender(false);
        });
        on(armyOwnCavInput, 'input', () => {
            armyOwnCav = clampOwn(armyOwnCavInput.value);
            saveArmyPref();
            scheduleArmyRender(false);
        });
        on(armyOwnArtInput, 'input', () => {
            armyOwnArt = clampOwn(armyOwnArtInput.value);
            saveArmyPref();
            scheduleArmyRender(false);
        });
        on(armyCompModalOverlay, 'click', (e) => {
            const adjBtn = e.target.closest('[data-own-adj]');
            if (!adjBtn) return;
            const [kind, deltaStr] = adjBtn.dataset.ownAdj.split(':');
            const d = Number(deltaStr) || 0;
            if (kind === 'inf') armyOwnInf = clampOwn(armyOwnInf + d);
            else if (kind === 'cav') armyOwnCav = clampOwn(armyOwnCav + d);
            else if (kind === 'art') armyOwnArt = clampOwn(armyOwnArt + d);
            saveArmyPref();
            renderArmyCompWorkbench(false);
        });
        on(armyFillIdealBtn, 'click', () => {
            const ideal = computeArmyFormula(armyTech, getArmyFormulaOpts());
            armyOwnInf = ideal.inf;
            armyOwnCav = ideal.cav;
            armyOwnArt = ideal.art;
            saveArmyPref();
            renderArmyCompWorkbench(false);
            showToast(`已填入军科 ${armyTech} 理想满编：${ideal.inf}步 / ${ideal.cav}骑 / ${ideal.art}炮`);
        });
        on(armyClearOwnedBtn, 'click', () => {
            armyOwnInf = 0;
            armyOwnCav = 0;
            armyOwnArt = 0;
            saveArmyPref();
            renderArmyCompWorkbench(false);
        });
        on(armySamplePoolBar, 'click', (e) => {
            const b = e.target.closest('[data-own-sample]');
            if (!b) return;
            const [i, c, a] = b.dataset.ownSample.split(',').map(Number);
            armyOwnInf = clampOwn(i);
            armyOwnCav = clampOwn(c);
            armyOwnArt = clampOwn(a);
            saveArmyPref();
            renderArmyCompWorkbench(false);
        });
        on(armyPresetBar, 'click', (e) => {
            const b = e.target.closest('[data-army-preset]');
            const p = b && ARMY_PRESETS[b.dataset.armyPreset];
            if (!p) return;
            armyRatioPct = p.ratioPct;
            armyInfCa = p.infCa;
            armyCavCa = p.cavCa;
            armyArtCa = p.artCa;
            armyFlatTerrain = p.flatTerrain;
            saveArmyPref();
            renderArmyCompWorkbench(false);
        });
        on(armyRatioBar, 'click', (e) => {
            const b = e.target.closest('[data-army-ratio]');
            if (b) {
                armyRatioPct = Number(b.dataset.armyRatio) || 50;
                saveArmyPref();
                renderArmyCompWorkbench(false);
            }
        });
        on(armyFlatTerrainChk, 'change', () => {
            armyFlatTerrain = armyFlatTerrainChk.checked;
            saveArmyPref();
            renderArmyCompWorkbench(false);
        });
        const clampCa = (el) => Math.max(-50, Math.min(200, Number(el.value) || 0));
        on(armyInfCaInput, 'input', () => {
            armyInfCa = clampCa(armyInfCaInput);
            saveArmyPref();
            renderArmyCompWorkbench(false);
        });
        on(armyCavCaInput, 'input', () => {
            armyCavCa = clampCa(armyCavCaInput);
            saveArmyPref();
            renderArmyCompWorkbench(false);
        });
        on(armyArtCaInput, 'input', () => {
            armyArtCa = clampCa(armyArtCaInput);
            saveArmyPref();
            renderArmyCompWorkbench(false);
        });
        on(armyTableModeBar, 'click', (e) => {
            const b = e.target.closest('[data-army-tmode]');
            if (b) {
                armyTableMode = b.dataset.armyTmode;
                saveArmyPref();
                renderArmyCompWorkbench(true);
            }
        });
        on(armyFortLevelBar, 'click', (e) => {
            const b = e.target.closest('[data-fort-lv]');
            if (b) {
                armyFortLv = Number(b.dataset.fortLv) || 2;
                saveArmyPref();
                renderArmyCompWorkbench(false);
            }
        });
        on(armyRatioCustomInput, 'input', () => {
            armyRatioPct = Math.max(50, Math.min(100, Math.round(Number(armyRatioCustomInput.value) || 50)));
            saveArmyPref();
            renderArmyCompWorkbench(false);
        });
        on(armyDiscInput, 'input', () => {
            const v = Number(armyDiscInput.value);
            armyDiscipline = Number.isFinite(v) ? Math.max(80, Math.min(160, Math.round(v * 10) / 10)) : 100;
            saveArmyPref();
            renderArmyCompWorkbench(false);
        });
        on(armySupplyInput, 'input', () => {
            const v = Math.round(Number(armySupplyInput.value) || 0);
            armySupplyLimit = v <= 0 ? 0 : Math.max(10, Math.min(120, v));
            saveArmyPref();
            renderArmyCompWorkbench(false);
        });
        on(armyTerrainBar, 'click', (e) => {
            const b = e.target.closest('[data-army-terrain]');
            if (b) {
                armyTerrain = b.dataset.armyTerrain;
                saveArmyPref();
                renderArmyCompWorkbench(false);
            }
        });
        on(armyNapoleonChk, 'change', () => {
            armyNapoleon = armyNapoleonChk.checked;
            saveArmyPref();
            renderArmyCompWorkbench(false);
        });
        on(armySiegePolicyChk, 'change', () => {
            armySiegePolicy = armySiegePolicyChk.checked;
            saveArmyPref();
            renderArmyCompWorkbench(false);
        });
        const armyViewTabs = $('armyViewTabs'),
            armyPaneResult = $('armyPaneResult'),
            armyPaneUnits = $('armyPaneUnits'),
            armyPaneTable = $('armyPaneTable'),
            armyPaneTips = $('armyPaneTips');

        function switchArmyView(viewName) {
            if (!armyViewTabs) return;
            currentArmyView = viewName || 'result';
            armyViewTabs.querySelectorAll('[data-army-view]').forEach((b) => {
                const active = b.dataset.armyView === currentArmyView;
                b.classList.toggle('is-active', active);
                b.setAttribute('aria-selected', String(active));
            });
            if (armyPaneResult) armyPaneResult.classList.toggle('is-active', currentArmyView === 'result');
            if (armyPaneUnits) armyPaneUnits.classList.toggle('is-active', currentArmyView === 'units');
            if (armyPaneTable) armyPaneTable.classList.toggle('is-active', currentArmyView === 'table');
            if (armyPaneTips) armyPaneTips.classList.toggle('is-active', currentArmyView === 'tips');
            if (currentArmyView === 'units' && armyPaneDirty.units) {
                const a = allocateOwnedTroops(armyTech, armyOwnInf, armyOwnCav, armyOwnArt, getArmyFormulaOpts());
                renderUnitsAndSiegePane(a);
                armyPaneDirty.units = false;
            } else if (currentArmyView === 'table' && armyPaneDirty.table) {
                const opts = getArmyFormulaOpts();
                const a = allocateOwnedTroops(armyTech, armyOwnInf, armyOwnCav, armyOwnArt, opts);
                const ml = armyMode === 'budget' ? '省钱满编' : (armyMode === 'maxdps' ? '极限满编' : '标准满编');
                renderArmyTablePane(a, opts, ml, true);
                armyPaneDirty.table = false;
            }
        }
        on(armyViewTabs, 'click', (e) => {
            const b = e.target.closest('[data-army-view]');
            if (b) switchArmyView(b.dataset.armyView);
        });
        on(armyTableBody, 'click', (e) => {
            const tr = e.target.closest('tr[data-row-tech]');
            if (tr) {
                armyTech = Number(tr.dataset.rowTech) || 16;
                saveArmyPref();
                renderArmyCompWorkbench(false);
                switchArmyView('result');
                showToast(`已切换至军科 ${armyTech} 级并重新分配`);
            }
        });
        on(armyCmdChips, 'click', (e) => {
            const chip = e.target.closest('[data-army-cmd]');
            if (!chip) return;
            const cmd = chip.dataset.armyCmd,
                note = chip.dataset.armyNote || '配兵实测指令';
            copyText(cmd).then(() => {
                pushHistory(cmd, `军科配兵 · ${note}`);
                chip.classList.add('is-copied');
                showToast(`已复制：${cmd}`);
                setTimeout(() => chip.classList.remove('is-copied'), 1100);
            }).catch(() => showToast('剪贴板受限，请手动复制', true));
        });
        on(armyCopyPlanBtn, 'click', () => {
            if (!currentArmyPlanCopyText) return;
            copyText(currentArmyPlanCopyText).then(() => {
                const sp = armyCopyPlanBtn.querySelector('.btn-text');
                if (sp) sp.textContent = '已复制方案';
                showToast(`已复制：${currentArmyPlanCopyText}`);
                setTimeout(() => {
                    if (sp) sp.textContent = '复制智能分配方案';
                }, 1400);
            }).catch(() => showToast('剪贴板受限，请手动复制', true));
        });
        const DIP_TECH_WIDTH = [5,5,25,25,25,25,25,35,35,35,35,35,50,50,50,50,50,50,60,60,60,60,65,65,75,75,75,75,75,75,75,75,75];
        const DIP_TECH_MORALE = [2,2,2,2.1,2.1,2.1,2.1,2.4,2.6,2.6,2.6,2.6,3,3,3,3,3,3,3.5,3.5,3.5,3.5,4,4,4,4.5,4.5,5,5,5.5,5.5,6,6];
        const NAVY_SHIPS_DB = {"heavy":[[3,"早期克拉克帆船",40,30,200],[9,"克拉克帆船",50,35,300],[15,"盖伦帆船",60,45,450],[19,"军用盖伦帆船",80,60,600],[22,"双层甲板战舰",100,75,750],[25,"三层甲板战舰",120,90,900]],"light":[[2,"三桅帆船",10,8,50,2.0],[9,"卡拉维尔帆船",13,10,75,2.5],[15,"早期三桅战舰",15,12,100,3.0],[19,"三桅战舰",20,16,125,3.5],[23,"重型三桅战舰",25,20,125,4.0],[26,"大型三桅战舰",30,24,150,5.0]],"galley":[[2,"桨帆船",12,8,60],[10,"桨帆战船",15,10,75],[14,"三桅桨帆船",18,12,90],[18,"快速桨帆船",24,16,120],[21,"双桅快船",30,20,150],[24,"群岛护航舰",36,24,180]],"trans":[[0,"独木战船",1,4,20],[2,"小型运输船",4,12,50],[10,"福禄特帆船",5,15,60],[13,"双桅横帆船",6,18,70],[17,"商业运输船",8,24,100],[22,"特拉巴库帆船",10,30,90],[26,"东印度商船",12,36,100]]};
        const NAVY_PRESETS = {
            standard: {
                label: '常规海洋国',
                sea: 'open',
                admMan: 3,
                widthMod: 0,
                heavyCa: 0,
                galleyCa: 0,
                dur: 0,
                flagship: true
            },
            britain: {
                label: '大不列颠',
                sea: 'open',
                admMan: 4,
                widthMod: 10,
                heavyCa: 20,
                galleyCa: 0,
                dur: 5,
                flagship: true
            },
            venice: {
                label: '威尼斯/奥斯曼',
                sea: 'inland',
                admMan: 3,
                widthMod: 0,
                heavyCa: 0,
                galleyCa: 25,
                dur: 5,
                flagship: true
            },
            iberia: {
                label: '西/葡远洋舰队',
                sea: 'open',
                admMan: 4,
                widthMod: 5,
                heavyCa: 10,
                galleyCa: 0,
                dur: 5,
                flagship: true
            },
            korea: {
                label: '朝鲜/日本',
                sea: 'inland',
                admMan: 3,
                widthMod: 0,
                heavyCa: 5,
                galleyCa: 15,
                dur: 15,
                flagship: true
            },
            dutch: {
                label: '尼德兰',
                sea: 'open',
                admMan: 4,
                widthMod: 10,
                heavyCa: 10,
                galleyCa: 0,
                dur: 5,
                flagship: true
            }
        };
        const NAVY_KEY_TECHS = [3,7,9,10,12,13,14,15,17,18,19,21,22,23,24,25,26,27,29,31,32];
        const NAVY_SPIKE_TECHS = new Set([3,7,9,10,12,13,14,15,17,18,19,21,22,23,24,25,26]);
        const NAVY_SPIKE_NOTES = {"3":"外交科技 3 · 早期克拉克帆船","7":"外交科技 7 · 基础交战宽度升至 35","9":"外交科技 9 · 克拉克帆船、卡拉维尔帆船","10":"外交科技 10 · 桨帆战船、福禄特帆船","12":"外交科技 12 · 基础交战宽度升至 50","13":"外交科技 13 · 双桅横帆船","14":"外交科技 14 · 三桅桨帆船","15":"外交科技 15 · 盖伦帆船、早期三桅战舰","17":"外交科技 17 · 商业运输船","18":"外交科技 18 · 基础交战宽度升至 60、快速桨帆船","19":"外交科技 19 · 军用盖伦帆船、三桅战舰","21":"外交科技 21 · 双桅快船","22":"外交科技 22 · 基础交战宽度升至 65、双层甲板战舰、特拉巴库帆船","23":"外交科技 23 · 重型三桅战舰","24":"外交科技 24 · 基础交战宽度升至 75、群岛护航舰","25":"外交科技 25 · 三层甲板战舰","26":"外交科技 26 · 大型三桅战舰、东印度商船"};
        const TAG_TO_NAVY_PRESET = {
            ENG: 'britain',
            GBR: 'britain',
            AVE: 'britain',
            VEN: 'venice',
            TUR: 'venice',
            GEN: 'venice',
            ARA: 'venice',
            BYZ: 'venice',
            MAM: 'venice',
            TUN: 'venice',
            DAN: 'venice',
            SWE: 'venice',
            SPA: 'iberia',
            CAS: 'iberia',
            POR: 'iberia',
            KOR: 'korea',
            JAP: 'korea',
            ODA: 'korea',
            ASK: 'korea',
            MNG: 'korea',
            QNG: 'korea',
            NED: 'dutch',
            HOL: 'dutch',
            BRB: 'dutch'
        };
        const compDomainSwitch = $('compDomainSwitch'),
            landCompSplit = $('landCompSplit'),
            navyCompSplit = $('navyCompSplit');
        const armyModalBox = armyCompModalOverlay.querySelector('.army-modal-box'),
            armyModalIconTile = $('armyModalIconTile'),
            armyCompModalSubtitle = $('armyCompModalSubtitle'),
            armyFooterHint = $('armyFooterHint'),
            armyFooterStatus = $('armyFooterStatus');
        const navyTechBadge = $('navyTechBadge'),
            navyTechSlider = $('navyTechSlider'),
            navyTechDecBtn = $('navyTechDecBtn'),
            navyTechIncBtn = $('navyTechIncBtn');
        const navyMilestoneBar = $('navyMilestoneBar'),
            navySeaBar = $('navySeaBar'),
            navyStrategyBar = $('navyStrategyBar');
        const navyOwnHeavyInput = $('navyOwnHeavyInput'),
            navyOwnGalleyInput = $('navyOwnGalleyInput'),
            navyOwnLightInput = $('navyOwnLightInput'),
            navyOwnTransInput = $('navyOwnTransInput');
        const navyFillIdealBtn = $('navyFillIdealBtn'),
            navyClearOwnedBtn = $('navyClearOwnedBtn'),
            navySamplePoolBar = $('navySamplePoolBar');
        const navyPresetBar = $('navyPresetBar'),
            navyAdmManInput = $('navyAdmManInput'),
            navyWidthModInput = $('navyWidthModInput'),
            navyDurInput = $('navyDurInput');
        const navyHeavyCaInput = $('navyHeavyCaInput'),
            navyGalleyCaInput = $('navyGalleyCaInput'),
            navyFlagshipChk = $('navyFlagshipChk');
        const navyViewTabs = $('navyViewTabs'),
            navyPaneResult = $('navyPaneResult'),
            navyPaneShips = $('navyPaneShips'),
            navyPaneTable = $('navyPaneTable'),
            navyPaneTips = $('navyPaneTips');
        const navyCopyPlanBtn = $('navyCopyPlanBtn'),
            navyKpiStrip = $('navyKpiStrip'),
            navyMeterTitle = $('navyMeterTitle'),
            navyMeterPct = $('navyMeterPct'),
            navyMeterFill = $('navyMeterFill');
        const navyBarHeavy = $('navyBarHeavy'),
            navyBarGalley = $('navyBarGalley'),
            navyBarLight = $('navyBarLight'),
            navyDmgLegend = $('navyDmgLegend');
        const navyBfTitle = $('navyBfTitle'),
            navyBfGrid = $('navyBfGrid'),
            navyBfFoot = $('navyBfFoot');
        const navyEconGrid = $('navyEconGrid'),
            navySquadGrid = $('navySquadGrid'),
            navyDiagList = $('navyDiagList'),
            navyCmdChips = $('navyCmdChips');
        const navyShipHeading = $('navyShipHeading'),
            navyShipCards = $('navyShipCards'),
            navyBlockadeDevInput = $('navyBlockadeDevInput'),
            navyLandStackInput = $('navyLandStackInput'),
            navySyncLandStackBtn = $('navySyncLandStackBtn'),
            navyOpsSummary = $('navyOpsSummary');
        const navyTableHint = $('navyTableHint'),
            navyTableModeBar = $('navyTableModeBar'),
            navyTableBody = $('navyTableBody');
        const savedNavyPref = loadStorage(STORAGE_KEYS.navyCompPref, null) || {};
        let navyConfigured = techValue(savedNavyPref.tech);
        let {
            domain: compDomain,
            tech: navyTech,
            sea: navySea,
            mode: navyMode,
            ownHeavy: navyOwnHeavy,
            ownGalley: navyOwnGalley,
            ownLight: navyOwnLight,
            ownTrans: navyOwnTrans,
            admMan: navyAdmMan,
            widthMod: navyWidthMod,
            dur: navyDur,
            heavyCa: navyHeavyCa,
            galleyCa: navyGalleyCa,
            flagship: navyFlagship,
            tmode: navyTableMode,
            blockadeDev: navyBlockadeDev,
            landStack: navyLandStack
        } = navyPrefs(savedNavyPref);

        function snapshotNavy() {
            return {
                domain: compDomain,
                tech: navyTech,
                sea: navySea,
                mode: navyMode,
                ownHeavy: navyOwnHeavy,
                ownGalley: navyOwnGalley,
                ownLight: navyOwnLight,
                ownTrans: navyOwnTrans,
                admMan: navyAdmMan,
                widthMod: navyWidthMod,
                dur: navyDur,
                heavyCa: navyHeavyCa,
                galleyCa: navyGalleyCa,
                flagship: navyFlagship,
                tmode: navyTableMode,
                blockadeDev: navyBlockadeDev,
                landStack: navyLandStack
            };
        }

        function applyNavy(p) {
            clearTimeout(navySaveTimer);
            navySaveTimer = 0;
            ({
                domain: compDomain,
                tech: navyTech,
                sea: navySea,
                mode: navyMode,
                ownHeavy: navyOwnHeavy,
                ownGalley: navyOwnGalley,
                ownLight: navyOwnLight,
                ownTrans: navyOwnTrans,
                admMan: navyAdmMan,
                widthMod: navyWidthMod,
                dur: navyDur,
                heavyCa: navyHeavyCa,
                galleyCa: navyGalleyCa,
                flagship: navyFlagship,
                tmode: navyTableMode,
                blockadeDev: navyBlockadeDev,
                landStack: navyLandStack
            } = p);
            navyConfigured = true;
        }
        let currentNavyPlanCopyText = '';
        let navySaveTimer = 0,
            navyRenderRaf = 0,
            navyPendingScroll = false,
            currentNavyView = 'result';
        const navyPaneDirty = {
            result: true,
            ships: true,
            table: true
        };

        function flushNavyPref() {
            clearTimeout(navySaveTimer);
            navySaveTimer = 0;
            return saveStorage(STORAGE_KEYS.navyCompPref, snapshotNavy());
        }

        function saveNavyPref() {
            navyConfigured = true;
            clearTimeout(navySaveTimer);
            navySaveTimer = setTimeout(flushNavyPref, 220);
        }

        function scheduleNavyRender(scrollActiveRow = false) {
            if (scrollActiveRow) navyPendingScroll = true;
            if (!navyRenderRaf) {
                navyRenderRaf = requestAnimationFrame(() => {
                    const sc = navyPendingScroll;
                    navyPendingScroll = false;
                    navyRenderRaf = 0;
                    renderNavyCompWorkbench(sc);
                });
            }
        }

        function flushPendingPrefs() {
            if (armySaveTimer) flushArmyPref();
            if (navySaveTimer) flushNavyPref();
        }
        window.addEventListener('pagehide', flushPendingPrefs);
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) flushPendingPrefs();
        });

        function pickShipTier(kind, lv) {
            const arr = NAVY_SHIPS_DB[kind];
            let cur = arr[0],
                next = null;
            for (let i = 0; i < arr.length; i++) {
                if (arr[i][0] <= lv) cur = arr[i];
                else {
                    next = arr[i];
                    break;
                }
            }
            return {
                cur,
                next
            };
        }

        function calcNavyWidth(tech, sea, admMan, widthMod) {
            const t = Math.max(3, Math.min(32, Math.round(Number(tech) || 15)));
            const base = DIP_TECH_WIDTH[t] || 25;
            const coastPen = (sea === 'coastal' || sea === 'inland') ? -0.20 : 0;
            const mult = (1 + (Number(widthMod) || 0) / 100) * (1 + (Number(admMan) || 0) * 0.10 + coastPen);
            return {
                base,
                eff: Math.max(1, Math.floor(base * mult + 1e-8)),
                coastPen
            };
        }

        function calcNavyEcon(heavy, galley, light, trans, tech) {
            const hT = pickShipTier('heavy', tech).cur,
                gT = pickShipTier('galley', tech).cur,
                lT = pickShipTier('light', tech).cur,
                tT = pickShipTier('trans', tech).cur;
            const cost = heavy * 50 + galley * 10 + light * 20 + trans * 12;
            const sailors = heavy * hT[4] + galley * gT[4] + light * lT[4] + trans * tT[4];
            const techMult = 1 + 0.1 * [3,5,9,15,19,22,25,27,29,31].filter(lv => lv <= tech).length;
            const maint = (heavy * 0.40 + galley * 0.03 + light * 0.04 + trans * 0.036) * techMult;
            return {
                cost,
                sailors,
                maint
            };
        }

        function calcShipPowers(tech, sea, heavyCa, galleyCa, dur) {
            const h = pickShipTier('heavy', tech).cur;
            const g = pickShipTier('galley', tech).cur;
            const l = pickShipTier('light', tech).cur;
            const tr = pickShipTier('trans', tech).cur;
            const durMult = 1 + (Number(dur) || 0) / 100;
            const hMult = 1 + (Number(heavyCa) || 0) / 100;
            const gInland = sea === 'inland' ? 1.0 : (sea === 'coastal' ? 0.5 : 0);
            const gMult = (1 + gInland) * (1 + (Number(galleyCa) || 0) / 100);
            const hPow = h[2] * hMult * (1 + 0.008 * h[3] * durMult);
            const gPow = g[2] * gMult * (1 + 0.008 * g[3] * durMult);
            const lPow = l[2] * (1 + 0.005 * l[3] * durMult);
            return {
                h,
                g,
                l,
                tr,
                hPow,
                gPow,
                lPow,
                hPerSlot: hPow / 3,
                gPerSlot: gPow,
                lPerSlot: lPow
            };
        }

        function computeIdealNavy(tech, sea, mode, admMan, widthMod, heavyCa, galleyCa, dur) {
            const t = Math.max(3, Math.min(32, Math.round(Number(tech) || 15)));
            const wObj = calcNavyWidth(t, sea, admMan, widthMod);
            const w = wObj.eff;
            const p = calcShipPowers(t, sea, heavyCa, galleyCa, dur);
            let heavy = 0,
                galley = 0;
            // Evaluate feasible full-width integer combinations. Galleys fill residual slots.
            const maxH=Math.floor(w/3);
            if(mode==='maxdps') heavy=p.hPerSlot>p.gPerSlot ? maxH : 0;
            else if(mode==='budget') heavy=0;
            else heavy=sea==='open' || p.hPerSlot>=p.gPerSlot ? maxH : 0;
            galley=w-3*heavy;
            const usedW = heavy * 3 + galley;
            const totalPow = heavy * p.hPow + galley * p.gPow;
            const econ = calcNavyEcon(heavy, galley, 0, 0, t);
            return {
                t,
                baseW: wObj.base,
                w,
                heavy,
                galley,
                usedW,
                totalPow,
                econ,
                p
            };
        }

        function allocateOwnedNavy() {
            const t = Math.max(3, Math.min(32, Math.round(Number(navyTech) || 15)));
            const wObj = calcNavyWidth(t, navySea, navyAdmMan, navyWidthMod);
            const w = wObj.eff;
            const p = calcShipPowers(t, navySea, navyHeavyCa, navyGalleyCa, navyDur);
            const ideal = computeIdealNavy(t, navySea, navyMode, navyAdmMan, navyWidthMod, navyHeavyCa, navyGalleyCa, navyDur);
            const pickCombatStack = (avH, avG) => {
                let bestScore = -1,
                    bestH = 0,
                    bestG = 0;
                const maxH = Math.min(avH, Math.floor(w / 3));
                const targetH=ideal.heavy;
                for (let h = 0; h <= maxH; h++) {
                    const g = Math.min(avG, w - h * 3);
                    const sc = navyMode==='maxdps' ? h*p.hPow+g*p.gPow :
                        (h*3+g)*1000-Math.abs(h-targetH);
                    if (sc > bestScore) {
                        bestScore = sc;
                        bestH = h;
                        bestG = g;
                    }
                }
                return {
                    heavy: bestH,
                    galley: bestG,
                    usedW: bestH * 3 + bestG,
                    pow: bestH * p.hPow + bestG * p.gPow
                };
            };
            const main = pickCombatStack(navyOwnHeavy, navyOwnGalley);
            const flagshipHeavyBonus = (navyFlagship && main.heavy >= 1)
                ? (p.h[2] * 1.5 * (1 + (Number(navyHeavyCa) || 0) / 100) * (1 + 0.008 * p.h[3] * 1.5 * (1 + (Number(navyDur) || 0) / 100)) - p.hPow)
                : 0;
            main.flagshipBonus = Math.max(0, flagshipHeavyBonus);
            main.pow += main.flagshipBonus;
            let remH = navyOwnHeavy - main.heavy,
                remG = navyOwnGalley - main.galley;
            const reserveStacks = [];
            while (reserveStacks.length < 8 && (remH * 3 + remG) >= Math.max(9, Math.floor(w * 0.5))) {
                const rs = pickCombatStack(remH, remG);
                if (rs.usedW === 0) break;
                reserveStacks.push(rs);
                remH -= rs.heavy;
                remG -= rs.galley;
            }
            const leftoverH = remH,
                leftoverG = remG;
            const noCombatShips = (navyOwnHeavy === 0 && navyOwnGalley === 0);
            const idealMaxH = Math.floor(w / 3);
            const refFlagBonus = (navyFlagship && idealMaxH >= 1) ? Math.max(0, flagshipHeavyBonus || (p.h[2] * 1.5 * (1 + (Number(navyHeavyCa) || 0) / 100) * (1 + 0.008 * p.h[3] * 1.5 * (1 + (Number(navyDur) || 0) / 100)) - p.hPow)) : 0;
            const theoryMaxPow = Math.max(idealMaxH * p.hPow + refFlagBonus + (w - idealMaxH * 3) * p.gPow, w * p.gPow, 1);
            const myMainPow = main.pow;
            const pct = Math.min(100, Math.round((myMainPow / theoryMaxPow) * 100));
            const totalShips = navyOwnHeavy + navyOwnGalley + navyOwnLight + navyOwnTrans;
            const totalCannons = navyOwnHeavy * p.h[2] + navyOwnGalley * p.g[2] + navyOwnLight * p.l[2] + navyOwnTrans * p.tr[2];
            return {
                t,
                baseW: wObj.base,
                w,
                coastPen: wObj.coastPen,
                morale: DIP_TECH_MORALE[t] || 2.5,
                p,
                ideal,
                main,
                reserveStacks,
                leftoverH,
                leftoverG,
                noCombatShips,
                myMainPow,
                theoryMaxPow,
                pct,
                totalShips,
                totalCannons
            };
        }

        function getNavyTechTip(lv, sea) {
            return NAVY_SPIKE_NOTES[lv] || ('基础宽度 '+DIP_TECH_WIDTH[lv]+' · 基础海军士气 '+DIP_TECH_MORALE[lv]);
        }
        function renderNavyBattlefieldViz(n) {
            if (!navyBfGrid) return;
            const w = n.w;
            const cells = [];
            {
                for (let i = 0; i < n.main.heavy; i++) {
                    const c = el('div', {
                        cls: 'navy-bf-cell is-heavy',
                        title: `重型船 ${n.p.h[1]}（占 3 格宽 · ${n.p.h[2]} 炮 / ${n.p.h[3]} 船体）`
                    }, '重×3');
                    c.style.gridColumn = 'span 3';
                    cells.push(c);
                }
                for (let i = 0; i < n.main.galley; i++) {
                    cells.push(el('div', {
                        cls: 'navy-bf-cell is-galley',
                        title: `桨帆船 ${n.p.g[1]}（占 1 格宽 · ${n.p.g[2]} 炮 / ${n.p.g[3]} 船体${navySea==='inland'?' · 内海作战能力+100%':navySea==='coastal'?' · 沿海作战能力+50%':''}）`
                    }, '桨'));
                }
                const emptySlots = Math.max(0, w - n.main.usedW);
                for (let i = 0; i < emptySlots; i++) cells.push(el('div', {
                    cls: 'navy-bf-cell is-empty',
                    title: '空闲交战宽度（可补战舰）'
                }));
            }
            const cols = Math.min(w, 36);
            navyBfGrid.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`;
            navyBfGrid.replaceChildren(...cells);
            const seaName = navySea === 'inland' ? '内海（宽-20%）' : (navySea === 'coastal' ? '沿海（宽-20%）' : '远洋深海（100% 战宽）');
            navyBfTitle.textContent = `海战交战宽度实景图（有效战宽 ${w} 格 · ${seaName}）`;
            const leftTxt = n.noCombatShips ? '🚨 致命警告：当前无重船或桨帆船。护贸与运输队不计入决战评分。' : (n.main.usedW < w ? `主力占 ${n.main.usedW}/${w} 格（空 ${w-n.main.usedW} 格，可再补 ${Math.floor((w-n.main.usedW)/3)} 重或 ${w-n.main.usedW} 桨）` : `主力 ${n.main.usedW}/${w} 格满宽接战！${navyFlagship?' · 含旗舰光环':''}`);
            const rightTxt = `基础 ${n.baseW} × 全局 ${(1 + navyWidthMod / 100).toFixed(2)} × 本地 ${(1 + navyAdmMan / 10 + n.coastPen).toFixed(2)}`;
            navyBfFoot.replaceChildren(el('span', {
                css: n.noCombatShips ? 'color:#FF7B72;font-weight:700;' : ''
            }, leftTxt), el('span', {
                css: 'color:#9EE5FF;'
            }, rightTxt));
        }

        function renderNavyShipsAndOps(n) {
            if (!navyShipCards) return;
            navyShipHeading.textContent = `外交科技 ${n.t} 级四类舰船型号与换代节点`;
            const hU = pickShipTier('heavy', n.t),
                gU = pickShipTier('galley', n.t),
                lU = pickShipTier('light', n.t),
                tU = pickShipTier('trans', n.t);
            navyShipCards.replaceChildren(el('div', {
                cls: 'army-unit-card is-heavy'
            }, el('span', {
                cls: 'army-unit-meta'
            }, `重型船 · 外科 ${hU.cur[0]} 解锁` + (hU.next ? ` → 下阶 ${hU.next[0]} 级` : ' · 已满阶')), el('div', {
                cls: 'army-unit-name'
            }, hU.cur[1]), el('div', {
                cls: 'army-unit-desc'
            }, `${hU.cur[2]} 门炮 / ${hU.cur[3]} 船体 / 占 3 格宽 / ${hU.cur[4]} 水手 / 造价 50 金。远洋深海与后期跨洋霸权的绝对核心。`)), el('div', {
                cls: 'army-unit-card is-galley'
            }, el('span', {
                cls: 'army-unit-meta'
            }, `桨帆船 · 外科 ${gU.cur[0]} 解锁` + (gU.next ? ` → 下阶 ${gU.next[0]} 级` : ' · 已满阶')), el('div', {
                cls: 'army-unit-name'
            }, gU.cur[1]), el('div', {
                cls: 'army-unit-desc'
            }, `${gU.cur[2]} 门炮 / ${gU.cur[3]} 船体 / 占 1 格宽 / ${gU.cur[4]} 水手 / 造价 10 金。内海作战能力 +100%，沿海 +50%。`)), el('div', {
                cls: 'army-unit-card is-light'
            }, el('span', {
                cls: 'army-unit-meta'
            }, `轻型船 · 外科 ${lU.cur[0]} 解锁` + (lU.next ? ` → 下阶 ${lU.next[0]} 级` : ' · 已满阶')), el('div', {
                cls: 'army-unit-name'
            }, lU.cur[1]), el('div', {
                cls: 'army-unit-desc'
            }, `${lU.cur[2]} 门炮 / ${lU.cur[3]} 船体 / 贸易力 ${lU.cur[5].toFixed(1)} / ${lU.cur[4]} 水手 / 造价 20 金。专职保护贸易、私掠与封锁，切勿编入决战。`)), el('div', {
                cls: 'army-unit-card is-trans'
            }, el('span', {
                cls: 'army-unit-meta'
            }, `运输船 · 外科 ${tU.cur[0]} 解锁` + (tU.next ? ` → 下阶 ${tU.next[0]} 级` : ' · 已满阶')), el('div', {
                cls: 'army-unit-name'
            }, tU.cur[1]), el('div', {
                cls: 'army-unit-desc'
            }, `${tU.cur[2]} 门炮 / ${tU.cur[3]} 船体 / 运载 1 团陆军 / ${tU.cur[4]} 水手 / 造价 12 金。与主力战舰分编，待夺取制海权后再护航抢滩。`)));
            if (Number(navyBlockadeDevInput.value) !== navyBlockadeDev) navyBlockadeDevInput.value = String(navyBlockadeDev);
            if (Number(navyLandStackInput.value) !== navyLandStack) navyLandStackInput.value = String(navyLandStack);
            const needed = Math.ceil(navyBlockadeDev);
            const lightNeedBlk = Math.ceil(needed / 10);
            const heavyNeedBlk = Math.ceil(needed / 5);
            const available = 5*navyOwnHeavy + 10*navyOwnLight + 8*navyOwnGalley + 5*navyOwnTrans;
            const canFullBlk = available >= needed;
            const transGap = Math.max(0, navyLandStack - navyOwnTrans);
            const trips = navyOwnTrans > 0 ? Math.ceil(navyLandStack / navyOwnTrans) : 0;
            const msgs = [
                [canFullBlk ? 'is-ok' : 'is-tip', `⚓ 同一海区基础封锁力 ${available} / ${needed}（重船 5、轻船 10、桨帆船 8、运输船 5）。单用轻船约需 ${lightNeedBlk} 艘，单用重船约需 ${heavyNeedBlk} 艘。${canFullBlk?'达到基础需求':'还差 '+(needed-available)+' 点'}。未计封锁效率、岸防和其他地方修正。`],
                [transGap === 0 ? 'is-ok' : 'is-tip', transGap === 0 ? `🚢 跨海整团登陆达标！你现有 ${navyOwnTrans} 艘运输船，可一次性运载全部 ${navyLandStack}k 陆军主力直接抢滩，无需分批被敌军半渡而击。` : `🚢 一次性运载 ${navyLandStack}k 陆军主力还差 ${transGap} 艘运输船（${trips?"当前需分 "+trips+" 趟运送":"当前无运输船，无法运送"}，补齐仅需 ${transGap*12} 金 + ${transGap*tU.cur[4]} 水手）。`]
            ];
            navyOpsSummary.replaceChildren(...msgs.map(([c, txt]) => el('div', {
                cls: 'army-diag-item' + (c ? ` ${c}` : '')
            }, txt)));
        }

        function renderNavyCompWorkbench(scrollActiveRow = false) {
            const n = allocateOwnedNavy();
            navyTech = n.t;
            navyTechBadge.textContent = `外交科技 ${n.t} · 宽${n.w}`;
            if (Number(navyTechSlider.value) !== n.t) navyTechSlider.value = String(n.t);
            navyTechDecBtn.disabled = n.t <= 3;
            navyTechIncBtn.disabled = n.t >= 32;
            if (Number(navyOwnHeavyInput.value) !== navyOwnHeavy) navyOwnHeavyInput.value = String(navyOwnHeavy);
            if (Number(navyOwnGalleyInput.value) !== navyOwnGalley) navyOwnGalleyInput.value = String(navyOwnGalley);
            if (Number(navyOwnLightInput.value) !== navyOwnLight) navyOwnLightInput.value = String(navyOwnLight);
            if (Number(navyOwnTransInput.value) !== navyOwnTrans) navyOwnTransInput.value = String(navyOwnTrans);
            if (Number(navyAdmManInput.value) !== navyAdmMan) navyAdmManInput.value = String(navyAdmMan);
            if (Number(navyWidthModInput.value) !== navyWidthMod) navyWidthModInput.value = String(navyWidthMod);
            if (Number(navyDurInput.value) !== navyDur) navyDurInput.value = String(navyDur);
            if (Number(navyHeavyCaInput.value) !== navyHeavyCa) navyHeavyCaInput.value = String(navyHeavyCa);
            if (Number(navyGalleyCaInput.value) !== navyGalleyCa) navyGalleyCaInput.value = String(navyGalleyCa);
            navyFlagshipChk.checked = navyFlagship;
            navyMilestoneBar.querySelectorAll('[data-navy-tech]').forEach((b) => {
                const bt = Number(b.dataset.navyTech);
                b.classList.toggle('is-active', bt === n.t || (bt === 25 && n.t >= 25));
            });
            navySeaBar.querySelectorAll('[data-navy-sea]').forEach((b) => b.classList.toggle('is-active', b.dataset.navySea === navySea));
            navyStrategyBar.querySelectorAll('[data-navy-mode]').forEach((b) => b.classList.toggle('is-active', b.dataset.navyMode === navyMode));
            navyTableModeBar.querySelectorAll('[data-navy-tmode]').forEach((b) => b.classList.toggle('is-active', b.dataset.navyTmode === navyTableMode));
            navyPresetBar.querySelectorAll('[data-navy-preset]').forEach((b) => {
                const pr = NAVY_PRESETS[b.dataset.navyPreset];
                const match = pr && pr.sea === navySea && pr.admMan === navyAdmMan && pr.widthMod === navyWidthMod && pr.heavyCa === navyHeavyCa && pr.galleyCa === navyGalleyCa && pr.dur === navyDur;
                b.classList.toggle('is-active', Boolean(match));
            });
            const winnerLbl = n.p.gPerSlot > n.p.hPerSlot ? '单格战力：桨帆占优' : '单格战力：重船占优';
            navyKpiStrip.replaceChildren(el('div', {
                cls: 'army-kpi-card'
            }, el('span', {
                cls: 'army-kpi-lbl'
            }, '有效海战宽度 / 基础士气'), el('span', {
                cls: 'army-kpi-val is-cyan'
            }, `${n.w} 格 · 士气 ${n.morale.toFixed(1)}`), el('span', {
                cls: 'army-kpi-sub'
            }, `满宽 ${Math.floor(n.w/3)}重${n.w%3?" + "+n.w%3+"桨":""} 或 ${n.w}桨`)), el('div', {
                cls: 'army-kpi-card'
            }, el('span', {
                cls: 'army-kpi-lbl'
            }, '当前重型船 (占3格)'), el('span', {
                cls: 'army-kpi-val'
            }, `${n.p.h[2]} 炮 / ${n.p.h[3]} 船体`), el('span', {
                cls: 'army-kpi-sub'
            }, `每格战力 ${n.p.hPerSlot.toFixed(1)} · ${n.p.h[1].split(' ')[0]}`)), el('div', {
                cls: 'army-kpi-card'
            }, el('span', {
                cls: 'army-kpi-lbl'
            }, '当前桨帆船 (占1格)'), el('span', {
                cls: 'army-kpi-val is-gold'
            }, `${n.p.g[2]} 炮 / ${n.p.g[3]} 船体`), el('span', {
                cls: 'army-kpi-sub'
            }, `每格战力 ${n.p.gPerSlot.toFixed(1)}${navySea==='inland'?' (内海×2)':''}`)), el('div', {
                cls: 'army-kpi-card'
            }, el('span', {
                cls: 'army-kpi-lbl'
            }, '轻船护贸 / 总舰炮'), el('span', {
                cls: 'army-kpi-val is-green'
            }, `${(navyOwnLight*n.p.l[5]).toFixed(1)} 贸易力`), el('span', {
                cls: 'army-kpi-sub'
            }, `全队 ${n.totalCannons} 炮 · ${winnerLbl}`)));
            navyMeterTitle.textContent = n.totalShips === 0 ? '请在左侧输入你现有的重型船、桨帆船、轻型船与运输船数量' : `手头共 ${n.totalShips} 艘船（${navyOwnHeavy}重/${navyOwnGalley}桨/${navyOwnLight}轻/${navyOwnTrans}运）· 外交科技 ${n.t} 主力评分占参考编队的比例`;
            navyMeterPct.textContent = `${n.pct}%`;
            navyMeterPct.className = 'army-meter-pct' + (n.pct < 60 ? ' is-low' : (n.pct < 85 ? ' is-mid' : ''));
            navyMeterFill.style.width = `${n.pct}%`;
            const hD = n.noCombatShips ? 0 : (n.main.heavy * n.p.hPow + (n.main.flagshipBonus || 0));
            const gD = n.noCombatShips ? 0 : n.main.galley * n.p.gPow;
            const sumD=hD+gD;
            const pH=sumD ? Math.round(hD*100/sumD) : 0;
            const pG=sumD ? 100-pH : 0;
            navyBarHeavy.style.width = `${pH}%`;
            navyBarGalley.style.width = `${pG}%`;
            navyBarLight.style.width = '0%';
            navyDmgLegend.replaceChildren(el('span', null, '决战评分构成：'), el('span', null, '■ ', el('b', {
                css: 'color:#60A5FA;'
            }, `重型船 ${pH}%`)), el('span', null, '■ ', el('b', {
                css: 'color:#FF9F0A;'
            }, `桨帆船 ${pG}%`)), el('span', {
                css: 'margin-left:auto;color:#9EE5FF;'
            }, winnerLbl));
            renderNavyBattlefieldViz(n);
            const myEcon = calcNavyEcon(navyOwnHeavy, navyOwnGalley, navyOwnLight, navyOwnTrans, n.t);
            const needH = Math.max(0, n.ideal.heavy - navyOwnHeavy);
            const needG = Math.max(0, n.ideal.galley - navyOwnGalley);
            const gapShips = needH + needG;
            const gapEcon = calcNavyEcon(needH, needG, 0, 0, n.t);
            const gapParts = [];
            if (needH > 0) gapParts.push(`+${needH}重`);
            if (needG > 0) gapParts.push(`+${needG}桨`);
            const modeLabel = navyMode === 'budget' ? '省钱满编' : (navyMode === 'maxdps' ? '极限满编' : '标准满编');
            navyEconGrid.replaceChildren(el('div', {
                cls: 'army-econ-card'
            }, el('span', {
                cls: 'army-econ-lbl'
            }, '现有全舰队造价 / 月维护'), el('div', {
                cls: 'army-econ-val'
            }, `${myEcon.maint.toFixed(1)} 金币/月`), el('span', {
                cls: 'army-econ-sub'
            }, `总造价 ${myEcon.cost} 金 · 需 ${myEcon.sailors.toLocaleString()} 水手`)), el('div', {
                cls: 'army-econ-card ' + (gapShips > 0 ? 'is-gap' : 'is-ok')
            }, el('div', {
                cls: 'army-econ-top'
            }, el('span', {
                cls: 'army-econ-lbl'
            }, `距「${modeLabel}」缺口`), gapShips > 0 && el('button', {
                type: 'button',
                cls: 'tool-btn is-orange',
                css: 'padding:0.12rem 0.44rem;font-size:10.6px;',
                on: {
                    click: () => {
                        navyOwnHeavy += needH;
                        navyOwnGalley += needG;
                        saveNavyPref();
                        renderNavyCompWorkbench(false);
                        showToast(`已按缺口补齐战舰：${gapParts.join(' ')}`);
                    }
                }
            }, '一键补齐')), el('div', {
                cls: 'army-econ-val'
            }, gapShips > 0 ? gapParts.join(' / ') : '已达标 ✓'), el('span', {
                cls: 'army-econ-sub'
            }, gapShips > 0 ? `需 ${gapEcon.cost} 金 + ${gapEcon.sailors.toLocaleString()} 水手（月维护 +${gapEcon.maint.toFixed(1)}）` : `当前战舰已覆盖 ${n.ideal.heavy}重 / ${n.ideal.galley}桨`)), el('div', {
                cls: 'army-econ-card'
            }, el('span', {
                cls: 'army-econ-lbl'
            }, `${modeLabel}参考 (${n.ideal.heavy}重/${n.ideal.galley}桨)`), el('div', {
                cls: 'army-econ-val',
                css: 'color:#8AE1FF;'
            }, `${n.ideal.econ.maint.toFixed(1)} 金币/月`), el('span', {
                cls: 'army-econ-sub'
            }, `造价 ${n.ideal.econ.cost} 金 · 水手 ${n.ideal.econ.sailors.toLocaleString()} · 占 ${n.ideal.usedW}/${n.w} 格`)));
            const squads = [];
            const copyParts = [];
            if (n.totalShips === 0) {
                squads.push({
                    cls: 'is-reinf',
                    badge: '等待输入舰船',
                    total: '0 艘',
                    comp: '先填左侧的重 / 桨 / 轻 / 运数量',
                    desc: '填完你游戏里现有的海军舰船，系统会自动按外交科技交战宽度拆分出「主力决战舰队 + 邻海添油接力队 + 护贸轻船队 + 跨海运输队」，或点击左侧「填满编」！'
                });
            } else {
                if (n.noCombatShips) {
                    squads.push({
                        cls: 'is-warn',
                        badge: '⚠️ 严禁决战 · 缺少主力战舰',
                        total: `0 战舰`,
                        comp: '0 重 / 0 桨（切勿拿轻船/运输船接敌）',
                        desc: `你当前没有重型船和桨帆船！在${navySea==='inland'?'内海':navySea==='coastal'?'沿海':'远洋'}强行用轻船或运输船打海战会被瞬间击沉并引发全队士气崩盘，建议先造 ${n.ideal.heavy} 重 / ${n.ideal.galley} 桨！`
                    });
                    copyParts.push(`缺战舰(建议补${n.ideal.heavy}重/${n.ideal.galley}桨)`);
                } else {
                    squads.push({
                        cls: 'is-main',
                        badge: '第 1 梯队 · 主力决战舰队（挂最高机动提督）',
                        total: `占 ${n.main.usedW}/${n.w} 宽`,
                        comp: `${n.main.heavy} 重型船 / ${n.main.galley} 桨帆船`,
                        desc: `严格卡住有效交战宽度 ${n.w} 格，不含任何脆皮轻船或运输船！${navyFlagship && n.main.heavy >= 1 ? '已计入旗舰重船基础 +50% 炮/船体加成（额外改装视方案另计）。' : (navyFlagship ? '已勾选旗舰（需至少 1 艘重船生效）。' : '')}开打后盯紧船体血条，一旦有船低于 50% 随时准备切替补队。`,
                        split: n.main.heavy > 0 && n.main.galley > 0 ? '混合舰队提示：重船先吃伤、桨帆靠低成本狂倾火力，接战前确保全船 100% 耐久！' : ''
                    });
                    copyParts.push(`主力决战(${n.main.heavy}重/${n.main.galley}桨)`);
                }
                if (n.reserveStacks.length > 0 || n.leftoverH > 0 || n.leftoverG > 0) {
                    const totResH = n.reserveStacks.reduce((s, x) => s + x.heavy, 0) + n.leftoverH;
                    const totResG = n.reserveStacks.reduce((s, x) => s + x.galley, 0) + n.leftoverG;
                    const resCount = n.reserveStacks.length + Number(totResH+totResG>0 && (n.leftoverH+n.leftoverG)>0);
                    squads.push({
                        cls: 'is-reinf',
                        badge: '第 2 梯队 · 邻海添油接力队',
                        total: `共 ${totResH+totResG} 艘战舰`,
                        comp: resCount > 1 ? `${n.reserveStacks.map(r=>r.heavy+"重/"+r.galley+"桨").join(" + ")}${n.leftoverH+n.leftoverG?"，另余 "+n.leftoverH+"重/"+n.leftoverG+"桨":""}` : `${totResH} 重 / ${totResG} 桨（停在相邻海格）`,
                        desc: '千万别把超出交战宽度的战舰第 1 天一起塞进海战！候补船每天白掉士气还吃沉船士气连锁惩罚。停在旁边海格，等主力掉血时立刻进场接替并把残血主力撤回港口修理！'
                    });
                    copyParts.push(`邻海替补(${totResH}重/${totResG}桨)`);
                }
                if (navyOwnLight > 0) {
                    const tradePwr = (navyOwnLight * n.p.l[5]).toFixed(1);
                    const blkDev = navyOwnLight * 10;
                    squads.push({
                        cls: 'is-siege',
                        badge: '第 3 梯队 · 护贸 / 私掠 / 封锁轻船队',
                        total: `${navyOwnLight} 艘轻船`,
                        comp: `${navyOwnLight} 轻型船（${tradePwr} 贸易力）`,
                        desc: `和平期派去核心贸易节点保护贸易或私掠宿敌，开战前务必勾选「战争时避入港口」或仅在夺取制海权后分兵封锁沿海（未计修正时基础封锁力 ${blkDev}）。`
                    });
                    copyParts.push(`护贸封锁(${navyOwnLight}轻)`);
                }
                if (navyOwnTrans > 0) {
                    const okLift = navyOwnTrans >= navyLandStack;
                    squads.push({
                        cls: okLift ? 'is-reinf' : 'is-siege',
                        badge: '第 4 梯队 · 跨海登陆运输队',
                        total: `${navyOwnTrans} 艘运输船`,
                        comp: `${navyOwnTrans} 运输船（单趟运 ${navyOwnTrans}k 陆军）`,
                        desc: okLift ? `可一次性完整运载 ${navyLandStack}k 陆军主力跨海登陆！开战时停在安全港口，待第 1 梯队打赢决战清场后再出海抢滩。` : `单趟可运 ${navyOwnTrans}k 兵（距离你设定的 ${navyLandStack}k 主力登陆还差 ${navyLandStack-navyOwnTrans} 艘），切勿直接混进决战舰队！`
                    });
                    copyParts.push(`跨海运输(${navyOwnTrans}运)`);
                }
            }
            navySquadGrid.replaceChildren(...squads.map((sq) => el('div', {
                cls: `army-squad-card ${sq.cls}`
            }, el('div', {
                cls: 'army-squad-head'
            }, el('span', {
                cls: 'army-squad-badge'
            }, sq.badge), el('span', {
                cls: 'army-squad-total'
            }, sq.total)), el('div', {
                cls: 'army-squad-comp'
            }, sq.comp), el('div', {
                cls: 'army-squad-desc'
            }, sq.desc), sq.split && el('div', {
                cls: 'army-squad-split'
            }, `⚓ ${sq.split}`))));
            const diags = [];
            if (n.totalShips > 0) {
                if (n.noCombatShips) {
                    diags.push(['is-danger', `🚨 致命缺口：你手头 0 艘主力战舰！在${navySea==='inland'?'内海':navySea==='coastal'?'沿海':'远洋'}至少造 ${n.ideal.heavy} 重 / ${n.ideal.galley} 桨再出海决战，否则轻船和运输船会被瞬间团灭。`]);
                } else if (n.main.usedW < n.w) {
                    const freeW = n.w - n.main.usedW;
                    diags.push(['is-tip', `📌 战宽未填满：主力仅占 ${n.main.usedW}/${n.w} 格（还空 ${freeW} 格）！如只补空位，可增加 ${freeW} 艘桨帆船。模板缺口另按目标船型计算。`]);
                }
                if (navySea === 'inland' && navyOwnHeavy > 0 && navyOwnGalley === 0 && navyMode !== 'maxdps') {
                    diags.push(['is-tip', `💡 内海性价比提示：桨帆船在内海获得 +100% 作战能力，月维护不到重船的 1/10！前期经济紧张可大胆用桨帆海替代重船。`]);
                } else if (navySea === 'open' && navyOwnGalley >= 10) {
                    diags.push(['is-danger', `🌊 远洋避坑警告：你在远洋海域带了 ${navyOwnGalley} 艘桨帆船！离开内海后桨帆失去 +100% 加成且船体极脆，会被敌方重船迅速击沉并拖垮全队士气，建议远洋换纯重船！`]);
                }
                if (navyAdmMan <= 1) {
                    diags.push(['is-tip', `🧭 提督机动偏低（当前 ${navyAdmMan} 点）：每 1 点机动直接 +10% 己方交战宽度！刷个高机动提督（或用海军传统/舰队学说）比多造几艘船提升更大。`]);
                }
                if (diags.length === 0) {
                    diags.push(['is-ok', `舰队模型评分为外交科技 ${n.t} 级参考值的 ${n.pct}%，开战前别忘确认全队已在港口完成「升级舰队」并满耐久！`]);
                }
                if (NAVY_SPIKE_NOTES[n.t]) diags.push(['', NAVY_SPIKE_NOTES[n.t]]);
            }
            navyDiagList.replaceChildren(...diags.map(([cls, txt]) => el('div', {
                cls: 'army-diag-item' + (cls ? ` ${cls}` : '')
            }, txt)));
            const chipSpecs = [];
            if (gapShips > 0) {
                const sNeed = Math.max(500, Math.ceil(gapEcon.sailors / 500) * 500);
                const cNeed = Math.max(100, Math.ceil(gapEcon.cost / 50) * 50);
                chipSpecs.push({
                    cmd: `sailors ${sNeed}`,
                    lbl: `精准补${sNeed}水手`,
                    note: `按当前补舰缺口精准补充 ${sNeed} 水手`,
                    gap: true
                });
                chipSpecs.push({
                    cmd: `cash ${cNeed}`,
                    lbl: `精准补${cNeed}造船金`,
                    note: `按当前补舰缺口精准补充 ${cNeed} 造船资金`,
                    gap: true
                });
            } else {
                chipSpecs.push({
                    cmd: 'sailors 20000',
                    lbl: '补2万水手',
                    note: '补充 20000 水手用于扩编舰队'
                });
                chipSpecs.push({
                    cmd: 'cash 5000',
                    lbl: '补5千造船金',
                    note: '补充 5000 金币建造或升级舰队'
                });
            }
            chipSpecs.push({
                cmd: 'dip 999',
                lbl: '补外点',
                note: '补充外交点数抢升外交科技解锁新船'
            }, {
                cmd: 'admiral 6 6 6 6',
                lbl: '刷6666提督',
                note: '生成 6 机动满属性海军提督（+60% 交战宽度）'
            }, {
                cmd: 'navy_tradition 100',
                lbl: '满海传统',
                note: '增加 100 海军传统，受上限限制'
            }, {
                cmd: 'set_leader_trait naval_gunner_personality',
                lbl: '重船+10%特质',
                note: '选中舰队后赋予海军炮手（重型船战力 +10%）'
            });
            navyCmdChips.replaceChildren(...chipSpecs.map((cs) => el('button', {
                type: 'button',
                cls: 'army-cmd-chip' + (cs.gap ? ' is-gap-chip' : ''),
                data: {
                    navyCmd: cs.cmd,
                    navyNote: cs.note
                }
            }, `${cs.cmd} `, el('span', null, cs.lbl))));
            const seaShort = navySea === 'inland' ? '内海' : (navySea === 'coastal' ? '沿海' : '远洋深海');
            currentNavyPlanCopyText = `EU4 外交科技 ${n.t}（${seaShort}·有效战宽 ${n.w}·机动${navyAdmMan}）现有 ${navyOwnHeavy}重/${navyOwnGalley}桨/${navyOwnLight}轻/${navyOwnTrans}运 智能分配：${copyParts.join(' | ')}（参考评分 ${n.pct}%，月维护约 ${myEcon.maint.toFixed(1)} 金）`;
            navyPaneDirty.result = false;
            navyPaneDirty.ships = true;
            navyPaneDirty.table = true;
            if (currentNavyView === 'ships') {
                renderNavyShipsAndOps(n);
                navyPaneDirty.ships = false;
            }
            if (currentNavyView === 'table') {
                renderNavyTablePane(n, seaShort, modeLabel, scrollActiveRow);
                navyPaneDirty.table = false;
            }
        }

        function renderNavyTablePane(n, seaShort, modeLabel, scrollActiveRow = false) {
            if (navyTableHint) navyTableHint.textContent = `点击任意一行立即切换左侧外交科技（当前：${seaShort} · ${modeLabel} · 提督机动 ${navyAdmMan}）`;
            const tList = navyTableMode === 'all32' ? Array.from({
                length: 30
            }, (_, i) => i + 3) : NAVY_KEY_TECHS;
            let activeTr = null;
            navyTableBody.replaceChildren(...tList.map((lv) => {
                const idR = computeIdealNavy(lv, navySea, navyMode, navyAdmMan, navyWidthMod, navyHeavyCa, navyGalleyCa, navyDur);
                const isCur = lv === n.t;
                const hShort = idR.p.h[1].split(' ')[0];
                const gShort = idR.p.g[1].split(' ')[0];
                const tr = el('tr', {
                    cls: (isCur ? 'is-active-row' : '') + (NAVY_SPIKE_TECHS.has(lv) ? ' is-spike-row' : ''),
                    data: {
                        navyRowTech: String(lv)
                    }
                }, el('td', null, `外交科技 ${lv}`), el('td', {
                    cls: 'army-col-mono'
                }, `${idR.w} 格`), el('td', {
                    cls: 'army-col-mono army-col-reinf'
                }, `${idR.heavy} 重 / ${idR.galley} 桨`), el('td', {
                    cls: 'army-col-std'
                }, `${hShort} / ${gShort}`), el('td', {
                    cls: 'army-col-mono army-col-max'
                }, `${idR.econ.maint.toFixed(1)} 金/月`), el('td', {
                    css: 'white-space:normal;min-width:190px;'
                }, getNavyTechTip(lv, navySea)));
                if (isCur) activeTr = tr;
                return tr;
            }));
            if (scrollActiveRow && activeTr) activeTr.scrollIntoView({
                block: 'nearest'
            });
        }

        function switchNavyView(viewName) {
            if (!navyViewTabs) return;
            currentNavyView = viewName || 'result';
            navyViewTabs.querySelectorAll('[data-navy-view]').forEach((b) => {
                const active = b.dataset.navyView === currentNavyView;
                b.classList.toggle('is-active', active);
                b.setAttribute('aria-selected', String(active));
            });
            if (navyPaneResult) navyPaneResult.classList.toggle('is-active', currentNavyView === 'result');
            if (navyPaneShips) navyPaneShips.classList.toggle('is-active', currentNavyView === 'ships');
            if (navyPaneTable) navyPaneTable.classList.toggle('is-active', currentNavyView === 'table');
            if (navyPaneTips) navyPaneTips.classList.toggle('is-active', currentNavyView === 'tips');
            if (currentNavyView === 'ships' && navyPaneDirty.ships) {
                renderNavyShipsAndOps(allocateOwnedNavy());
                navyPaneDirty.ships = false;
            } else if (currentNavyView === 'table' && navyPaneDirty.table) {
                const n = allocateOwnedNavy();
                const ss = navySea === 'inland' ? '内海' : (navySea === 'coastal' ? '沿海' : '远洋深海');
                const ml = navyMode === 'budget' ? '省钱满编' : (navyMode === 'maxdps' ? '极限满编' : '标准满编');
                renderNavyTablePane(n, ss, ml, true);
                navyPaneDirty.table = false;
            }
        }

        function switchCompDomain(domain, persist = true) {
            compDomain = domain === 'navy' ? 'navy' : 'land';
            const isNavy = compDomain === 'navy';
            if (compDomainSwitch) {
                compDomainSwitch.querySelectorAll('[data-comp-domain]').forEach((b) => {
                    const act = b.dataset.compDomain === compDomain;
                    b.classList.toggle('is-active', act);
                    b.setAttribute('aria-selected', String(act));
                });
            }
            if (landCompSplit) landCompSplit.classList.toggle('is-domain-hidden', isNavy);
            if (navyCompSplit) navyCompSplit.classList.toggle('is-domain-hidden', !isNavy);
            if (armyModalBox) armyModalBox.classList.toggle('is-navy-active', isNavy);
            if (armyModalIconTile) {
                armyModalIconTile.className = 'modal-icon-tile ' + (isNavy ? 'is-cyan' : 'is-green');
                armyModalIconTile.replaceChildren(createIcon(isNavy ? '#i-ship' : '#i-sword'));
            }
            const titleEl = $('armyCompModalTitle');
            if (titleEl) titleEl.textContent = isNavy ? '智能配兵工作台 · 海军' : '智能配兵工作台 · 陆军';
            if (armyCompModalSubtitle) armyCompModalSubtitle.textContent = isNavy ? '外交科技 3~32 · 按有效交战宽度、提督机动、海域修正、旗舰与船体火力编队估算。' : '军事科技 1~32 · 战宽布阵、双阶段火力/冲击、训练度、地形、补给拆队与步骑比承压校验。';
            if (armyFooterHint) {
                const kbd = t => el('span', {
                    cls: 'combo-kbd'
                }, t);
                armyFooterHint.replaceChildren(isNavy ? '海战编队参考 · 费用未计超上限等修正 · 按 ' : '陆战编队参考 · 评分与实际伤害不同 · 按 ', kbd('←'), ' / ', kbd('→'), isNavy ? ' 微调外交科技 · 快捷键 ' : ' 微调军科 · 快捷键 ', kbd('Alt+A'));
            }
            if (armyFooterStatus) {
                armyFooterStatus.textContent = isNavy ? '已自动记忆舰队、海域与提督配置' : '已自动记忆兵力、策略与科技组';
                armyFooterStatus.style.color = isNavy ? '#9EE5FF' : '#A6F4C5';
            }
            if (persist) saveNavyPref();
            if (isNavy) renderNavyCompWorkbench(false);
            else renderArmyCompWorkbench(false);
        }

        function openNavyCompModal(triggerEl = openArmyCompBtn) {
            if (globalLinkEnabled && globalTag && TAG_TO_NAVY_PRESET[globalTag]) {
                const pr = NAVY_PRESETS[TAG_TO_NAVY_PRESET[globalTag]];
                if (pr && !navyConfigured) {
                    navySea = pr.sea;
                    navyAdmMan = pr.admMan;
                    navyWidthMod = pr.widthMod;
                    navyHeavyCa = pr.heavyCa;
                    navyGalleyCa = pr.galleyCa;
                    navyDur = pr.dur;
                }
            }
            switchNavyView('result');
            switchCompDomain('navy', true);
            openModal('armyCompModalOverlay', triggerEl);
        }
        on(compDomainSwitch, 'click', (e) => {
            const b = e.target.closest('[data-comp-domain]');
            if (b) switchCompDomain(b.dataset.compDomain, true);
        });
        on(navyViewTabs, 'click', (e) => {
            const b = e.target.closest('[data-navy-view]');
            if (b) switchNavyView(b.dataset.navyView);
        });
        on(navyTechSlider, 'input', () => {
            navyTech = Number(navyTechSlider.value) || 15;
            saveNavyPref();
            scheduleNavyRender(true);
        });
        on(navyTechDecBtn, 'click', () => {
            if (navyTech > 3) {
                navyTech -= 1;
                saveNavyPref();
                renderNavyCompWorkbench(true);
            }
        });
        on(navyTechIncBtn, 'click', () => {
            if (navyTech < 32) {
                navyTech += 1;
                saveNavyPref();
                renderNavyCompWorkbench(true);
            }
        });
        on(navyMilestoneBar, 'click', (e) => {
            const b = e.target.closest('[data-navy-tech]');
            if (b) {
                navyTech = Number(b.dataset.navyTech) || 15;
                saveNavyPref();
                renderNavyCompWorkbench(true);
            }
        });
        on(navySeaBar, 'click', (e) => {
            const b = e.target.closest('[data-navy-sea]');
            if (b) {
                navySea = b.dataset.navySea;
                saveNavyPref();
                renderNavyCompWorkbench(false);
            }
        });
        on(navyStrategyBar, 'click', (e) => {
            const b = e.target.closest('[data-navy-mode]');
            if (b) {
                navyMode = b.dataset.navyMode;
                saveNavyPref();
                renderNavyCompWorkbench(false);
            }
        });
        on(navyOwnHeavyInput, 'input', () => {
            navyOwnHeavy = clampOwn(navyOwnHeavyInput.value);
            saveNavyPref();
            scheduleNavyRender(false);
        });
        on(navyOwnGalleyInput, 'input', () => {
            navyOwnGalley = clampOwn(navyOwnGalleyInput.value);
            saveNavyPref();
            scheduleNavyRender(false);
        });
        on(navyOwnLightInput, 'input', () => {
            navyOwnLight = clampOwn(navyOwnLightInput.value);
            saveNavyPref();
            scheduleNavyRender(false);
        });
        on(navyOwnTransInput, 'input', () => {
            navyOwnTrans = clampOwn(navyOwnTransInput.value);
            saveNavyPref();
            scheduleNavyRender(false);
        });
        on(navyCompSplit, 'click', (e) => {
            const adjBtn = e.target.closest('[data-navy-adj]');
            if (!adjBtn) return;
            const [kind, deltaStr] = adjBtn.dataset.navyAdj.split(':');
            const d = Number(deltaStr) || 0;
            if (kind === 'heavy') navyOwnHeavy = clampOwn(navyOwnHeavy + d);
            else if (kind === 'galley') navyOwnGalley = clampOwn(navyOwnGalley + d);
            else if (kind === 'light') navyOwnLight = clampOwn(navyOwnLight + d);
            else if (kind === 'trans') navyOwnTrans = clampOwn(navyOwnTrans + d);
            saveNavyPref();
            renderNavyCompWorkbench(false);
        });
        on(navyFillIdealBtn, 'click', () => {
            const id = computeIdealNavy(navyTech, navySea, navyMode, navyAdmMan, navyWidthMod, navyHeavyCa, navyGalleyCa, navyDur);
            navyOwnHeavy = id.heavy;
            navyOwnGalley = id.galley;
            saveNavyPref();
            renderNavyCompWorkbench(false);
            showToast(`已填入外交科技 ${navyTech} 理想满编：${id.heavy}重 / ${id.galley}桨（保留原轻船与运输船）`);
        });
        on(navyClearOwnedBtn, 'click', () => {
            navyOwnHeavy = 0;
            navyOwnGalley = 0;
            navyOwnLight = 0;
            navyOwnTrans = 0;
            saveNavyPref();
            renderNavyCompWorkbench(false);
        });
        on(navySamplePoolBar, 'click', (e) => {
            const b = e.target.closest('[data-navy-sample]');
            if (!b) return;
            const [h, g, l, tr] = b.dataset.navySample.split(',').map(Number);
            navyOwnHeavy = clampOwn(h);
            navyOwnGalley = clampOwn(g);
            navyOwnLight = clampOwn(l);
            navyOwnTrans = clampOwn(tr);
            saveNavyPref();
            renderNavyCompWorkbench(false);
        });
        on(navyPresetBar, 'click', (e) => {
            const b = e.target.closest('[data-navy-preset]');
            const pr = b && NAVY_PRESETS[b.dataset.navyPreset];
            if (!pr) return;
            navySea = pr.sea;
            navyAdmMan = pr.admMan;
            navyWidthMod = pr.widthMod;
            navyHeavyCa = pr.heavyCa;
            navyGalleyCa = pr.galleyCa;
            navyDur = pr.dur;
            navyFlagship = pr.flagship;
            saveNavyPref();
            renderNavyCompWorkbench(false);
            showToast(`已套用「${pr.label}」海军流派配置`);
        });
        on(navyAdmManInput, 'input', () => {
            navyAdmMan = Math.max(0, Math.min(6, Math.round(Number(navyAdmManInput.value) || 0)));
            saveNavyPref();
            renderNavyCompWorkbench(false);
        });
        on(navyWidthModInput, 'input', () => {
            navyWidthMod = Math.max(-30, Math.min(100, Math.round(Number(navyWidthModInput.value) || 0)));
            saveNavyPref();
            renderNavyCompWorkbench(false);
        });
        on(navyDurInput, 'input', () => {
            navyDur = Math.max(-20, Math.min(100, Math.round(Number(navyDurInput.value) || 0)));
            saveNavyPref();
            renderNavyCompWorkbench(false);
        });
        on(navyHeavyCaInput, 'input', () => {
            navyHeavyCa = clampCa(navyHeavyCaInput);
            saveNavyPref();
            renderNavyCompWorkbench(false);
        });
        on(navyGalleyCaInput, 'input', () => {
            navyGalleyCa = clampCa(navyGalleyCaInput);
            saveNavyPref();
            renderNavyCompWorkbench(false);
        });
        on(navyFlagshipChk, 'change', () => {
            navyFlagship = navyFlagshipChk.checked;
            saveNavyPref();
            renderNavyCompWorkbench(false);
        });
        on(navyTableModeBar, 'click', (e) => {
            const b = e.target.closest('[data-navy-tmode]');
            if (b) {
                navyTableMode = b.dataset.navyTmode;
                saveNavyPref();
                renderNavyCompWorkbench(true);
            }
        });
        on(navyTableBody, 'click', (e) => {
            const tr = e.target.closest('tr[data-navy-row-tech]');
            if (tr) {
                navyTech = Number(tr.dataset.navyRowTech) || 15;
                saveNavyPref();
                renderNavyCompWorkbench(false);
                switchNavyView('result');
                showToast(`已切换至外交科技 ${navyTech} 级并重新编队`);
            }
        });
        on(navyBlockadeDevInput, 'input', () => {
            navyBlockadeDev = Math.max(3, Math.min(999, Math.round(Number(navyBlockadeDevInput.value) || 60)));
            saveNavyPref();
            renderNavyCompWorkbench(false);
        });
        on(navyLandStackInput, 'input', () => {
            navyLandStack = Math.max(1, Math.min(300, Math.round(Number(navyLandStackInput.value) || 34)));
            saveNavyPref();
            renderNavyCompWorkbench(false);
        });
        on(navySyncLandStackBtn, 'click', () => {
            const la = allocateOwnedTroops(armyTech, armyOwnInf, armyOwnCav, armyOwnArt, getArmyFormulaOpts());
            const stackSize = la.main.inf + la.main.cav + la.main.art;
            if (!stackSize) {showToast('当前没有可同步的陆军主力，请先配置步兵或骑兵',true);return;}
            navyLandStack = Math.min(300, stackSize);
            saveNavyPref();
            renderNavyCompWorkbench(false);
            showToast(`已同步陆军主力规模：${navyLandStack} 团（军科 ${la.t}）`);
        });
        on(navyCmdChips, 'click', (e) => {
            const chip = e.target.closest('[data-navy-cmd]');
            if (!chip) return;
            const cmd = chip.dataset.navyCmd,
                note = chip.dataset.navyNote || '海军配兵实测指令';
            copyText(cmd).then(() => {
                pushHistory(cmd, `海军配兵 · ${note}`);
                chip.classList.add('is-copied');
                showToast(`已复制：${cmd}`);
                setTimeout(() => chip.classList.remove('is-copied'), 1100);
            }).catch(() => showToast('剪贴板受限，请手动复制', true));
        });
        on(navyCopyPlanBtn, 'click', () => {
            if (!currentNavyPlanCopyText) return;
            copyText(currentNavyPlanCopyText).then(() => {
                const sp = navyCopyPlanBtn.querySelector('.btn-text');
                if (sp) sp.textContent = '已复制方案';
                showToast(`已复制：${currentNavyPlanCopyText}`);
                setTimeout(() => {
                    if (sp) sp.textContent = '复制海军编队方案';
                }, 1400);
            }).catch(() => showToast('剪贴板受限，请手动复制', true));
        });
        switchCompDomain(compDomain, false);
        const cmdPaletteOverlay = $('cmdPaletteOverlay');
        const cmdPaletteInput = $('cmdPaletteInput');
        const cmdPaletteList = $('cmdPaletteList');
        const cmdPaletteCount = $('cmdPaletteCount');
        const openCmdPaletteBtn = $('openCmdPaletteBtn');
        let cmdPaletteResults = [];
        let cmdPaletteIdx = 0;
        let cmdPaletteTimer = 0;
        const COUNTRY_EXACT_MAP = new Map();
        for (let i = 0; i < COUNTRY_TAGS.length; i++) {
            const c = COUNTRY_TAGS[i];
            if (c.cnLower && !COUNTRY_EXACT_MAP.has(c.cnLower)) COUNTRY_EXACT_MAP.set(c.cnLower, c);
            if (c.enLower && !COUNTRY_EXACT_MAP.has(c.enLower)) COUNTRY_EXACT_MAP.set(c.enLower, c);
            if (Array.isArray(c.slang)) {
                for (let si = 0; si < c.slang.length; si++) {
                    const sl = c.slang[si].toLowerCase();
                    if (sl && !COUNTRY_EXACT_MAP.has(sl)) COUNTRY_EXACT_MAP.set(sl, c);
                }
            }
        }
        const PROV_EXACT_MAP = new Map();
        const HOT_PROV_INDEX = HOT_PROVINCES.map((p) => {
            if (p.cnLower && !PROV_EXACT_MAP.has(p.cnLower)) PROV_EXACT_MAP.set(p.cnLower, p);
            const baseCn = p.cnLower.replace(/\s*\([^)]*\)/g, '').trim();
            if (baseCn && !PROV_EXACT_MAP.has(baseCn)) PROV_EXACT_MAP.set(baseCn, p);
            if (p.enLower && !PROV_EXACT_MAP.has(p.enLower)) PROV_EXACT_MAP.set(p.enLower, p);
            if (Array.isArray(p.slang)) {
                for (let si = 0; si < p.slang.length; si++) {
                    const sl = p.slang[si].toLowerCase();
                    if (sl && !PROV_EXACT_MAP.has(sl)) PROV_EXACT_MAP.set(sl, p);
                }
            }
            return {
                p,
                hay: p.searchStr
            };
        });
        const RISE_PAL_INDEX = NATION_RISE_PRESETS.map((r) => ({
            r,
            hay: `${r.name} ${r.mainTag} ${(r.tags||[]).join(' ')} ${(r.selfTags||[]).join(' ')} ${r.slang||''} ${r.era||''} ${r.desc||''} ${r.region||''}`.toLowerCase()
        }));
        const WIKI_PAL_INDEX = WIKI_GUIDES.map((w) => ({
            w,
            hay: `${w.title} ${w.catLabel} ${w.slang||''} ${w.summary||''}`.toLowerCase()
        }));

        function buildPaletteResults(rawQ) {
            const q = rawQ.trim().toLowerCase();
            const out = [];
            const quickActions = [{
                kind: 'action',
                badge: '工作台',
                cls: 'is-rise',
                title: '打开国家崛起模拟 (50国)',
                sub: 'Alt+R · 逐条复制历史崛起路线',
                run: () => openRiseModalBtn.click()
            }, {
                kind: 'action',
                badge: '工作台',
                cls: 'is-combo',
                title: '打开开局连招助手 (9+)',
                sub: 'Alt+C · 批量开局与自定义连招',
                run: () => openComboModalBtn.click()
            }, {
                kind: 'action',
                badge: '工作台',
                cls: 'is-tag',
                title: '打开智能配兵分配器 (陆军 1~32军科)',
                sub: 'Alt+A · 按现有步骑炮估算编队与布阵',
                run: () => {
                    switchCompDomain('land', true);
                    openArmyCompModal(null, openArmyCompBtn);
                }
            }, {
                kind: 'action',
                badge: '海军',
                cls: 'is-wiki',
                title: '打开智能配兵 · 海军配兵 (3~32外交科技)',
                sub: 'Alt+A · 有效海战宽度、重船/内海桨帆分配、护贸封锁与旗舰搭配',
                run: () => openNavyCompModal(openArmyCompBtn)
            }, {
                kind: 'action',
                badge: '工作台',
                cls: 'is-prov',
                title: '打开理念与政策搭配器 (25理念组)',
                sub: 'Alt+I · 自由搭配 1~8 理念组，算政策总加成并生成指令',
                run: () => openIdeaPlannerBtn.click()
            }, {
                kind: 'action',
                badge: '奇观',
                cls: 'is-rise',
                title: '打开名胜与运河 & 一键省包 (141+42)',
                sub: 'Alt+M · 满级效果速查，一键割地/同化/永宣并置顶逐条复制',
                run: () => openMonHubBtn.click()
            }, {
                kind: 'action',
                badge: '工作台',
                cls: 'is-wiki',
                title: '打开实战教学 / 官方 Wiki (28篇)',
                sub: 'Alt+W · 高伤打法、造核、贸易与破产',
                run: () => openWikiModalBtn.click()
            }, {
                kind: 'action',
                badge: '工作台',
                cls: 'is-prov',
                title: '打开国家代码 / 热门省份速查',
                sub: 'Alt+T · 977 国家 Tag + 83 热门省份',
                run: () => openTagDrawerBtn.click()
            }, {
                kind: 'action',
                badge: '偏好',
                cls: '',
                title: '切换紧凑列表 / 卡片视图',
                sub: 'Alt+L · 双屏/窄窗适用',
                run: () => toggleCompactBtn.click()
            }, {
                kind: 'action',
                badge: '偏好',
                cls: '',
                title: '切换「点选即复制」开关',
                sub: '点击快捷胶囊直接填入并复制',
                run: () => toggleAutoCopyBtn.click()
            }, {
                kind: 'action',
                badge: '浮窗',
                cls: 'is-wiki',
                title: '打开 / 关闭真·置顶悬浮窗',
                sub: 'Alt+P · 始终置顶于无边框 EU4 游戏角落',
                run: () => openOrTogglePip({
                    toggleOnly: true
                })
            }, {
                kind: 'action',
                badge: '联动',
                cls: '',
                title: '开启 / 暂停全局参数联动',
                sub: 'Alt+G · 控制全局国家/省份自动代入',
                run: () => toggleGlobalLinkBtn.click()
            }];
            if (!q) {
                return quickActions;
            }
            const terms = q.split(/\s+/).filter(Boolean);
            let cmdAdded = 0;
            for (let i = 0; i < cards.length && cmdAdded < 10; i++) {
                const item = cards[i];
                if (matchesSearchTerms(item, terms)) {
                    const previewCmd = getCommandText(item);
                    out.push({
                        kind: 'cmd',
                        badge: '指令',
                        cls: 'is-cmd',
                        title: item.name,
                        sub: `${previewCmd} · ${item.effect}`,
                        item,
                        run: () => {
                            closeAllModals();
                            triggerCardCopy(item);
                        },
                        enqueue: () => {
                            closeAllModals();
                            enqueueCard(item);
                        }
                    });
                    cmdAdded++;
                }
            }
            let monAdded = 0;
            for (let i = 0; i < MONUMENTS_DB.length && monAdded < 4; i++) {
                const m = MONUMENTS_DB[i];
                const hay = `${m.name} ${m.prov} ${m.id} ${m.eff} ${m.req} ${m.alias||''}`.toLowerCase();
                if (terms.every((t) => hay.includes(t))) {
                    const cmd = `own_core ${m.id}`;
                    out.push({
                        kind: 'mon',
                        badge: '奇观',
                        cls: 'is-rise',
                        title: `${m.name} (${m.prov} ${m.id})`,
                        sub: `${m.eff} · 回车复制 ${cmd}`,
                        run: async () => {
                            closeAllModals();
                            try {
                                await copyText(cmd);
                                pushHistory(cmd, `奇观：${m.name} (${m.prov})`);
                                showToast(`已复制：${cmd}（${m.name}）`);
                            } catch (_) {
                                showToast('复制失败', true);
                            }
                        },
                        enqueue: () => {
                            closeAllModals();
                            addToExecQueue(cmd, m.name, `奇观：${m.name} (${m.prov})`);
                        }
                    });
                    monAdded++;
                }
            }
            let riseAdded = 0;
            for (let i = 0; i < RISE_PAL_INDEX.length && riseAdded < 4; i++) {
                const {
                    r,
                    hay
                } = RISE_PAL_INDEX[i];
                if (terms.every((t) => hay.includes(t))) {
                    out.push({
                        kind: 'rise',
                        badge: '崛起',
                        cls: 'is-rise',
                        title: `${r.name} (${r.mainTag}) 崛起路线`,
                        sub: `${r.era||'历史破局'} · ${r.steps.length} 步`,
                        run: () => openNationRiseModal(r.id, openCmdPaletteBtn)
                    });
                    riseAdded++;
                }
            }
            const allCombos = getAllCombos();
            let comboAdded = 0;
            for (let i = 0; i < allCombos.length && comboAdded < 3; i++) {
                const c = allCombos[i];
                const hay = `${c.name} ${c.desc||''}`.toLowerCase();
                if (terms.every((t) => hay.includes(t))) {
                    out.push({
                        kind: 'combo',
                        badge: '连招',
                        cls: 'is-combo',
                        title: c.name,
                        sub: `${c.steps.length} 步 · ${c.desc||'开局连招'}`,
                        run: () => {
                            activeComboId = c.id;
                            renderCombo(true);
                            openModal('comboModalOverlay', openCmdPaletteBtn);
                        }
                    });
                    comboAdded++;
                }
            }
            let wikiAdded = 0;
            for (let i = 0; i < WIKI_PAL_INDEX.length && wikiAdded < 4; i++) {
                const {
                    w,
                    hay
                } = WIKI_PAL_INDEX[i];
                if (terms.every((t) => hay.includes(t))) {
                    out.push({
                        kind: 'wiki',
                        badge: 'Wiki',
                        cls: 'is-wiki',
                        title: w.title,
                        sub: `${w.catLabel} · ${w.summary}`,
                        run: () => {
                            openWikiModal(w.id, openCmdPaletteBtn);
                        }
                    });
                    wikiAdded++;
                }
            }
            let tagAdded = 0;
            for (let i = 0; i < COUNTRY_TAGS.length && tagAdded < 4; i++) {
                const c = COUNTRY_TAGS[i];
                if (terms.every((t) => c.searchStr.includes(t))) {
                    out.push({
                        kind: 'tag',
                        badge: '设全局国',
                        cls: 'is-tag',
                        title: `${c.cn} (${c.tag})`,
                        sub: `${c.en} · 回车设为全局联动国家`,
                        run: () => applyGlobalTag(c.tag)
                    });
                    tagAdded++;
                }
            }
            let provAdded = 0;
            for (let i = 0; i < HOT_PROV_INDEX.length && provAdded < 4; i++) {
                const {
                    p,
                    hay
                } = HOT_PROV_INDEX[i];
                if (terms.every((t) => hay.includes(t))) {
                    out.push({
                        kind: 'prov',
                        badge: '设全局省',
                        cls: 'is-prov',
                        title: `${p.cn} (ID: ${p.id})`,
                        sub: `${p.note||p.en} · 回车设为全局联动省份`,
                        run: () => applyGlobalProv(p.id)
                    });
                    provAdded++;
                }
            }
            quickActions.forEach((a) => {
                const hay = `${a.title} ${a.sub}`.toLowerCase();
                if (terms.every((t) => hay.includes(t))) out.push(a);
            });
            return out;
        }

        function renderCmdPalette() {
            cmdPaletteResults = buildPaletteResults(cmdPaletteInput.value);
            if (cmdPaletteIdx >= cmdPaletteResults.length) cmdPaletteIdx = 0;
            cmdPaletteCount.textContent = cmdPaletteInput.value.trim() ? `找到 ${cmdPaletteResults.length} 项匹配` : `快捷工作台 (${cmdPaletteResults.length})`;
            if (cmdPaletteResults.length === 0) {
                cmdPaletteList.replaceChildren(el('p', {
                    css: 'margin:1.2rem 0;text-align:center;font-size:13px;color:var(--text-muted);'
                }, '未找到匹配项，试试输入国名（如「奥斯曼」）、省份（如「罗马」）或功能（如「配兵」「造核」）'));
                return;
            }
            const frag = document.createDocumentFragment();
            cmdPaletteResults.forEach((entry, idx) => {
                const btn = el('button', {
                    type: 'button',
                    cls: 'cmd-palette-item' + (idx === cmdPaletteIdx ? ' is-active' : ''),
                    role: 'option',
                    'aria-selected': String(idx === cmdPaletteIdx),
                    data: {
                        palIdx: String(idx)
                    }
                }, el('div', {
                    cls: 'cmd-palette-main'
                }, el('div', {
                    cls: 'cmd-palette-title'
                }, entry.title), el('div', {
                    cls: 'cmd-palette-sub'
                }, entry.sub)), el('span', {
                    cls: `cmd-palette-badge ${entry.cls||''}`
                }, entry.badge));
                frag.appendChild(btn);
            });
            cmdPaletteList.replaceChildren(frag);
        }

        function openCmdPalette(triggerEl = openCmdPaletteBtn) {
            clearTimeout(cmdPaletteTimer);
            cmdPaletteTimer = 0;
            cmdPaletteInput.value = '';
            cmdPaletteIdx = 0;
            renderCmdPalette();
            openModal('cmdPaletteOverlay', triggerEl);
            requestAnimationFrame(() => safeFocus(cmdPaletteInput, true));
        }
        if (openCmdPaletteBtn) {
            openCmdPaletteBtn.addEventListener('click', () => openCmdPalette(openCmdPaletteBtn));
        }
        cmdPaletteInput.addEventListener('input', () => {
            clearTimeout(cmdPaletteTimer);
            cmdPaletteTimer = setTimeout(() => {
                cmdPaletteTimer = 0;
                cmdPaletteIdx = 0;
                renderCmdPalette();
            }, 45);
        });
        cmdPaletteInput.addEventListener('keydown', (e) => {
            if (cmdPaletteTimer && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter')) {
                clearTimeout(cmdPaletteTimer);
                cmdPaletteTimer = 0;
                cmdPaletteIdx = 0;
                renderCmdPalette();
            }
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (cmdPaletteResults.length) {
                    cmdPaletteIdx = (cmdPaletteIdx + 1) % cmdPaletteResults.length;
                    renderCmdPalette();
                    const activeEl = cmdPaletteList.querySelector('.cmd-palette-item.is-active');
                    if (activeEl) activeEl.scrollIntoView({
                        block: 'nearest'
                    });
                }
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (cmdPaletteResults.length) {
                    cmdPaletteIdx = (cmdPaletteIdx - 1 + cmdPaletteResults.length) % cmdPaletteResults.length;
                    renderCmdPalette();
                    const activeEl = cmdPaletteList.querySelector('.cmd-palette-item.is-active');
                    if (activeEl) activeEl.scrollIntoView({
                        block: 'nearest'
                    });
                }
            } else if (e.key === 'Enter') {
                e.preventDefault();
                const picked = cmdPaletteResults[cmdPaletteIdx];
                if (picked) {
                    if (e.shiftKey && typeof picked.enqueue === 'function') picked.enqueue();
                    else if (typeof picked.run === 'function') picked.run();
                }
            }
        });
        cmdPaletteList.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-pal-idx]');
            if (!btn) return;
            const picked = cmdPaletteResults[Number(btn.dataset.palIdx)];
            if (!picked) return;
            if (e.shiftKey && typeof picked.enqueue === 'function') picked.enqueue();
            else if (typeof picked.run === 'function') picked.run();
        });

        function tryResolveCardInput(item) {
            if (!item || !item.input || item.input.disabled) return;
            const raw = sanitizeArg(item.input.value);
            if (!raw) return;
            const low = raw.toLowerCase();
            if (item.inputType === 'tag' || item.inputType === 'optional_tag') {
                if (/^[A-Za-z0-9]{3}$/.test(raw)) return;
                const exact = COUNTRY_EXACT_MAP.get(low);
                const partial = exact || COUNTRY_TAGS.find((c) => c.cnLower.startsWith(low) || c.enLower.startsWith(low));
                if (partial) {
                    item.input.value = partial.tag;
                    updatePreview(item);
                    showToast(`已自动识别国家：${partial.cn} → ${partial.tag}`);
                }
            } else if (['province', 'optional_prov', 'colonize_target', 'embrace_pair'].includes(item.inputType)) {
                if (/^\d+/.test(raw)) return;
                const exact = PROV_EXACT_MAP.get(low);
                const partial = exact || HOT_PROVINCES.find((p) => p.cnLower.includes(low) || p.enLower.includes(low));
                if (partial) {
                    item.input.value = partial.id;
                    updatePreview(item);
                    showToast(`已自动识别省份：${partial.cn} → ${partial.id}`);
                }
            } else if (item.isReligion) {
                if (/^(\d+|[A-Za-z0-9]{3})$/.test(raw)) return;
                const cMatch = COUNTRY_EXACT_MAP.get(low) || COUNTRY_TAGS.find((c) => c.cnLower.startsWith(low) || c.enLower.startsWith(low));
                if (cMatch) {
                    item.input.value = cMatch.tag;
                    updatePreview(item);
                    showToast(`已自动识别国家：${cMatch.cn} → ${cMatch.tag}`);
                    return;
                }
                const pMatch = PROV_EXACT_MAP.get(low) || HOT_PROVINCES.find((p) => p.cnLower.includes(low) || p.enLower.includes(low));
                if (pMatch) {
                    item.input.value = pMatch.id;
                    updatePreview(item);
                    showToast(`已自动识别省份：${pMatch.cn} → ${pMatch.id}`);
                }
            }
        }
        grid.addEventListener('focusout', (e) => {
            const inp = e.target.closest('.target-id-input');
            if (!inp) return;
            const cardEl = inp.closest('.trait-card');
            const item = cardEl ? cardMap.get(cardEl) : null;
            if (item) tryResolveCardInput(item);
        });
        if (appSidebar) {
            let swipeStartX = 0,
                swipeStartY = 0;
            appSidebar.addEventListener('touchstart', (e) => {
                if (!appSidebar.classList.contains('is-mobile-open') || !e.touches.length) return;
                swipeStartX = e.touches[0].clientX;
                swipeStartY = e.touches[0].clientY;
            }, {
                passive: true
            });
            appSidebar.addEventListener('touchend', (e) => {
                if (!appSidebar.classList.contains('is-mobile-open') || !e.changedTouches.length) return;
                const dx = e.changedTouches[0].clientX - swipeStartX;
                const dy = Math.abs(e.changedTouches[0].clientY - swipeStartY);
                if (dx < -55 && dy < 70) closeMobileSidebar();
            }, {
                passive: true
            });
        }
        document.addEventListener('keydown', (e) => {
            if (e.repeat && (e.key === ' ' || e.key === 'Enter' || ['q', 'f', 'c'].includes(e.key.toLowerCase())) && !e.target.closest?.('input,textarea,select')) {
                e.preventDefault();
                return;
            }
            if (e.defaultPrevented || ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('button,a,[role="button"]'))) return;
            const tag = document.activeElement ? document.activeElement.tagName : '';
            const isEditable = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
            if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                if (cmdPaletteOverlay.classList.contains('is-open')) closeAllModals();
                else openCmdPalette(document.activeElement);
                return;
            }
            if (e.key === 'Tab') {
                const activeOv = document.querySelector('.overlay.is-open');
                if (activeOv) {
                    const focusables = Array.from(activeOv.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter((node) => node.offsetParent !== null);
                    if (focusables.length > 0) {
                        const first = focusables[0],
                            last = focusables[focusables.length - 1];
                        if (e.shiftKey && (document.activeElement === first || !activeOv.contains(document.activeElement))) {
                            e.preventDefault();
                            last.focus();
                            return;
                        }
                        if (!e.shiftKey && (document.activeElement === last || !activeOv.contains(document.activeElement))) {
                            e.preventDefault();
                            first.focus();
                            return;
                        }
                    }
                }
            }
            if (!isEditable && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector('.overlay.is-open')) {
                const kl = e.key.toLowerCase();
                if (kl === 'j' || e.key === 'ArrowDown') {
                    const vis = getVisibleCardItems();
                    if (vis.length > 0) {
                        e.preventDefault();
                        moveKbdFocus(kbdFocusIndex < 0 ? 0 : kbdFocusIndex + 1);
                        return;
                    }
                } else if (kl === 'k' || e.key === 'ArrowUp') {
                    const vis = getVisibleCardItems();
                    if (vis.length > 0) {
                        e.preventDefault();
                        moveKbdFocus(kbdFocusIndex <= 0 ? vis.length - 1 : kbdFocusIndex - 1);
                        return;
                    }
                } else if (kbdFocusIndex >= 0 && (kl === 'c' || kl === 'f' || kl === 'q' || e.key === 'Enter')) {
                    const vis = getVisibleCardItems();
                    const focusedItem = vis[kbdFocusIndex];
                    if (focusedItem) {
                        if (kl === 'c' || e.key === 'Enter') {
                            e.preventDefault();
                            triggerCardCopy(focusedItem);
                            return;
                        }
                        if (kl === 'f') {
                            e.preventDefault();
                            focusedItem.favBtn.click();
                            showToast(favSet.has(focusedItem.key) ? `已收藏「${focusedItem.name}」` : `已取消收藏「${focusedItem.name}」`);
                            return;
                        }
                        if (kl === 'q') {
                            e.preventDefault();
                            enqueueCard(focusedItem);
                            return;
                        }
                    }
                }
            }
            if (e.altKey && !e.ctrlKey && !e.metaKey) {
                const k = e.key.toLowerCase();
                if (k >= '1' && k <= '7') {
                    e.preventDefault();
                    const idx = Number(k) - 1;
                    if (filterBtns[idx]) switchMainFilter(filterBtns[idx].dataset.filter);
                    return;
                }
                if (k === 'r') {
                    e.preventDefault();
                    openRiseModalBtn.click();
                    return;
                }
                if (k === 'a') {
                    e.preventDefault();
                    openArmyCompBtn.click();
                    return;
                }
                if (k === 'i') {
                    e.preventDefault();
                    openIdeaPlannerBtn.click();
                    return;
                }
                if (k === 'm') {
                    e.preventDefault();
                    openMonHubBtn.click();
                    return;
                }
                if (k === 'w') {
                    e.preventDefault();
                    openWikiModalBtn.click();
                    return;
                }
                if (k === 't') {
                    e.preventDefault();
                    openTagDrawerBtn.click();
                    return;
                }
                if (k === 'c') {
                    e.preventDefault();
                    openComboModalBtn.click();
                    return;
                }
                if (k === 'g') {
                    e.preventDefault();
                    toggleGlobalLinkBtn.click();
                    return;
                }
                if (k === 'l') {
                    e.preventDefault();
                    toggleCompactBtn.click();
                    return;
                }
                if (k === 'b') {
                    e.preventDefault();
                    if (document.querySelector('.overlay.is-open')) return;
                    if (mqSidebarDesktop.matches) {
                        applyDesktopSidebarState(!isSidebarCollapsed, true);
                    } else if (appSidebar.classList.contains('is-mobile-open')) {
                        closeMobileSidebar();
                    } else {
                        openMobileSidebar();
                    }
                    return;
                }
                if (k === 'p') {
                    e.preventDefault();
                    openOrTogglePip({
                        toggleOnly: true
                    });
                    return;
                }
                if (k === 'q') {
                    if (queueDock.classList.contains('is-open') && execQueue.length > 0) {
                        e.preventDefault();
                        triggerExecQueueNext();
                    } else if (riseDock.classList.contains('is-open')) {
                        e.preventDefault();
                        triggerRiseNext();
                    } else if (comboDock.classList.contains('is-open')) {
                        e.preventDefault();
                        triggerComboNext();
                    }
                    return;
                }
            }
            if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !isEditable && !e.ctrlKey && !e.metaKey && !e.altKey && armyCompModalOverlay.classList.contains('is-open')) {
                e.preventDefault();
                const step = (e.key === 'ArrowRight' ? 1 : -1);
                if (typeof compDomain !== 'undefined' && compDomain === 'navy') {
                    const nextN = Math.max(3, Math.min(32, navyTech + step));
                    if (nextN !== navyTech) {
                        navyTech = nextN;
                        saveNavyPref();
                        renderNavyCompWorkbench(true);
                    }
                } else {
                    const nextT = Math.max(1, Math.min(32, armyTech + step));
                    if (nextT !== armyTech) {
                        armyTech = nextT;
                        saveArmyPref();
                        renderArmyCompWorkbench(true);
                    }
                }
            } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !isEditable && !e.ctrlKey && !e.metaKey && !e.altKey && wikiModalOverlay.classList.contains('is-open')) {
                e.preventDefault();
                stepWikiGuide(e.key === 'ArrowRight' ? 1 : -1);
            } else if (e.key === ' ' && !isEditable && !e.ctrlKey && !e.metaKey && !e.altKey && riseModalOverlay.classList.contains('is-open')) {
                e.preventDefault();
                triggerRiseNext();
            } else if (e.key === ' ' && !isEditable && !e.ctrlKey && !e.metaKey && !e.altKey && comboModalOverlay.classList.contains('is-open') && !comboEditorForm.classList.contains('is-open')) {
                e.preventDefault();
                triggerComboNext();
            } else if (e.key === '/' && !isEditable && !e.ctrlKey && !e.metaKey && !e.altKey) {
                e.preventDefault();
                if (wikiModalOverlay.classList.contains('is-open')) {
                    wikiSearchInput.focus();
                    wikiSearchInput.select();
                } else if (riseModalOverlay.classList.contains('is-open')) {
                    riseSearchInput.focus();
                    riseSearchInput.select();
                } else if ($('tagDrawerOverlay').classList.contains('is-open')) {
                    tagSearchInput.focus();
                    tagSearchInput.select();
                } else if (!document.querySelector('.overlay.is-open')) {
                    if (window.scrollY > 240) window.scrollTo({
                        top: 0,
                        behavior: 'smooth'
                    });
                    searchInput.focus();
                    searchInput.select();
                }
            } else if (e.key === '?' && !isEditable && !e.ctrlKey && !e.metaKey && !e.altKey) {
                const kbdOv = $('kbdModalOverlay');
                if (kbdOv.classList.contains('is-open')) {
                    e.preventDefault();
                    closeAllModals();
                } else if (!document.querySelector('.overlay.is-open')) {
                    e.preventDefault();
                    openModal('kbdModalOverlay', openKbdModalBtn);
                }
            } else if (e.key === 'Escape') {
                if (appSidebar && appSidebar.classList.contains('is-mobile-open')) {
                    closeMobileSidebar();
                } else if (globalTagDropdown.classList.contains('is-open') || globalProvDropdown.classList.contains('is-open')) {
                    closeGlobalDropdowns();
                } else if (document.activeElement === wikiSearchInput && wikiSearchInput.value) {
                    wikiSearchInput.value = '';
                    wikiSearchQuery = '';
                    renderWikiGuides();
                } else if (document.activeElement === riseSearchInput && riseSearchInput.value) {
                    riseSearchInput.value = '';
                    riseSearchQuery = '';
                    renderNationRise();
                } else if (document.querySelector('.overlay.is-open')) {
                    closeAllModals();
                } else if (toggleGuardPanel.classList.contains('is-open')) {
                    closeToggleGuard();
                } else if (historyPanel.classList.contains('is-open')) {
                    closeHistory();
                } else if (document.activeElement === searchInput && searchInput.value) {
                    clearSearchBtn.click();
                } else if (document.activeElement && document.activeElement.blur) {
                    document.activeElement.blur();
                }
            }
        });
        const mq = window.matchMedia('(pointer: fine) and (min-width: 1024px) and (prefers-reduced-motion: no-preference)');
        if (mq.matches) {
            const lb = $('lightBlue'),
                lo = $('lightOrange');
            let raf = 0,
                lx = 0,
                ly = 0;
            document.addEventListener('mousemove', (e) => {
                if (!mq.matches || document.hidden || document.body.classList.contains('modal-open')) return;
                lx = e.clientX;
                ly = e.clientY;
                if (!raf) {
                    raf = requestAnimationFrame(() => {
                        raf = 0;
                        if (document.hidden || document.body.classList.contains('modal-open')) return;
                        const mx = (lx - window.innerWidth * 0.5) * 0.04;
                        const my = (ly - window.innerHeight * 0.5) * 0.04;
                        lb.style.transform = `translate3d(${mx}px,${my}px,0)`;
                        lo.style.transform = `translate3d(${-mx}px,${-my}px,0)`;
                    });
                }
            }, {
                passive: true
            });
        }
        const mqCardGlow = window.matchMedia('(pointer: fine) and (min-width: 768px) and (prefers-reduced-motion: no-preference)');
        if (mqCardGlow.matches && grid) {
            let gRaf = 0,
                gCard = null,
                gRect = null,
                gX = 0,
                gY = 0;
            window.addEventListener('scroll', () => {
                gRect = null;
            }, {
                passive: true
            });
            window.addEventListener('resize', () => {
                gRect = null;
            }, {
                passive: true
            });
            grid.addEventListener('pointermove', (e) => {
                if (!mqCardGlow.matches || document.hidden || document.body.classList.contains('modal-open') || document.body.classList.contains('is-compact')) return;
                const c = e.target.closest('.trait-card');
                if (!c) return;
                if (c !== gCard) {
                    gCard = c;
                    gRect = null;
                }
                gX = e.clientX;
                gY = e.clientY;
                if (!gRaf) {
                    gRaf = requestAnimationFrame(() => {
                        gRaf = 0;
                        if (!gCard || !gCard.isConnected) return;
                        if (!gRect) gRect = gCard.getBoundingClientRect();
                        gCard.style.setProperty('--mx', (gX - gRect.left) + 'px');
                        gCard.style.setProperty('--my', (gY - gRect.top) + 'px');
                    });
                }
            }, {
                passive: true
            });
            grid.addEventListener('pointerleave', () => {
                gCard = null;
                gRect = null;
            }, {
                passive: true
            });
        }(() => {
            const rc = {
                all: NATION_RISE_PRESETS.length,
                eu: 0,
                mena: 0,
                asia: 0
            };
            NATION_RISE_PRESETS.forEach((r) => {
                if (Object.prototype.hasOwnProperty.call(rc, r.region)) rc[r.region]++;
            });
            const rLabels = {
                all: `全部 ${rc.all}`,
                eu: `欧洲 ${rc.eu}`,
                mena: `中东印非 ${rc.mena}`,
                asia: `亚美 ${rc.asia}`
            };
            riseRegionBar.querySelectorAll('[data-rise-region]').forEach((b) => {
                if (rLabels[b.dataset.riseRegion]) b.textContent = rLabels[b.dataset.riseRegion];
            });
            const hotBtn = tagRegionBar.querySelector('[data-region="hot"]');
            if (hotBtn) hotBtn.textContent = `热门大国 (${COUNTRY_TAGS.filter((c)=>c.isHot).length})`;
            const allCountryBtn = tagRegionBar.querySelector('[data-region="all"]');
            if (allCountryBtn) allCountryBtn.textContent = `全部 (${COUNTRY_TAGS.length})`;
            const provTabBtn = drawerModeTabs.querySelector('[data-drawer-mode="province"]');
            if (provTabBtn) provTabBtn.textContent = `热门省份 (${HOT_PROVINCES.length})`;
            const pc = {
                all: HOT_PROVINCES.length,
                cap: 0,
                gold: 0,
                holy: 0,
                strat: 0
            };
            HOT_PROVINCES.forEach((p) => {
                if (Object.prototype.hasOwnProperty.call(pc, p.cat)) pc[p.cat]++;
            });
            const pLabels = {
                all: `全部 (${pc.all})`,
                cap: `首都/商港 (${pc.cap})`,
                gold: `金矿/名矿 (${pc.gold})`,
                holy: `圣城/奇观 (${pc.holy})`,
                strat: `运河/要冲 (${pc.strat})`
            };
            provCatBar.querySelectorAll('[data-prov-cat]').forEach((b) => {
                if (pLabels[b.dataset.provCat]) b.textContent = pLabels[b.dataset.provCat];
            });
        })();
        const openPipBtn = $('openPipBtn'),
            pipBtnText = $('pipBtnText');
        let pipTab = 'flow',
            pipFlowMode = 'auto',
            pipIsFallback = false,
            pipRaf = 0,
            pipStatusEl = null,
            pipStatusTimer = 0;

        function syncPipButtons() {
            const isOpen = Boolean(activePipWin && !activePipWin.closed);
            if (openPipBtn) {
                openPipBtn.classList.toggle('is-pip-active', isOpen);
                openPipBtn.setAttribute('aria-pressed', String(isOpen));
            }
            if (pipBtnText) pipBtnText.textContent = isOpen ? '关闭置顶浮窗 (Alt+P)' : '置顶悬浮窗 (Alt+P)';
        }

        function getResolvedPipFlowMode() {
            if (pipFlowMode === 'queue' || pipFlowMode === 'rise' || pipFlowMode === 'combo') return pipFlowMode;
            if (queueDock.classList.contains('is-open') && execQueue.length > 0) return 'queue';
            if (riseDock.classList.contains('is-open')) return 'rise';
            if (comboDock.classList.contains('is-open')) return 'combo';
            if (execQueue.length > 0) return 'queue';
            return 'rise';
        }

        function pipEl(doc, tag, props, ...kids) {
            const n = doc.createElement(tag);
            if (props) {
                for (const [k, v] of Object.entries(props)) {
                    if (v === undefined || v === null || v === false) continue;
                    if (k === 'cls') n.className = v;
                    else if (k === 'css') n.style.cssText = v;
                    else if (k === 'on') {
                        for (const [ev, fn] of Object.entries(v)) n.addEventListener(ev, fn);
                    } else if (k === 'disabled') n.disabled = Boolean(v);
                    else n.setAttribute(k, String(v));
                }
            }
            const add = (x) => {
                if (x === null || x === undefined || x === false) return;
                if (Array.isArray(x)) x.forEach(add);
                else n.appendChild(typeof x === 'string' ? doc.createTextNode(x) : x);
            };
            kids.forEach(add);
            return n;
        }

        function closePipWindow() {
            if (activePipWin && !activePipWin.closed) {
                try {
                    activePipWin.close();
                } catch (_) {}
            }
            activePipWin = null;
            pipStatusEl = null;
            clearTimeout(pipStatusTimer);
            onPipSyncHook = null;
            onPipToastHook = null;
            syncPipButtons();
        }

        function renderPipContent() {
            if (!activePipWin || activePipWin.closed) return;
            let doc;
            try {
                doc = activePipWin.document;
            } catch (_) {
                activePipWin = null;
                syncPipButtons();
                return;
            }
            const root = doc.getElementById('pipRoot');
            if (!root) return;
            const tagVal = globalLinkEnabled ? globalTag : '';
            const provVal = globalLinkEnabled ? globalProv : '';
            const toggles = Array.from(activeToggleCmds);
            const headBadges = [];
            if (tagVal) headBadges.push(pipEl(doc, 'span', {
                cls: 'p-pill is-tag',
                title: `当前全局国家：${COUNTRY_TAG_MAP[tagVal]||tagVal}`
            }, `国 ${tagVal}`));
            if (provVal) headBadges.push(pipEl(doc, 'span', {
                cls: 'p-pill is-prov',
                title: `当前全局省份：${PROV_NAME_MAP[provVal]||provVal}`
            }, `省 ${provVal}`));
            const head = pipEl(doc, 'div', {
                cls: 'p-head'
            }, pipEl(doc, 'div', {
                cls: 'p-brand'
            }, pipEl(doc, 'span', {
                cls: 'p-dot'
            }), pipEl(doc, 'strong', null, pipIsFallback ? 'EU4 迷你浮窗' : 'EU4 置顶浮窗'), ...headBadges), pipEl(doc, 'div', {
                cls: 'p-hacts'
            }, pipEl(doc, 'button', {
                type: 'button',
                cls: 'p-mini',
                title: '切回主控制台窗口',
                on: {
                    click: () => {
                        try {
                            window.focus();
                        } catch (_) {}
                    }
                }
            }, '主窗'), pipEl(doc, 'button', {
                type: 'button',
                cls: 'p-mini is-close',
                title: '关闭浮窗 (Esc)',
                on: {
                    click: closePipWindow
                }
            }, '✕')));
            const tabs = pipEl(doc, 'div', {
                cls: 'p-tabs',
                role: 'tablist'
            }, pipEl(doc, 'button', {
                type: 'button',
                cls: 'p-tab' + (pipTab === 'flow' ? ' is-on' : ''),
                on: {
                    click: () => {
                        pipTab = 'flow';
                        renderPipContent();
                    }
                }
            }, '1 流程'), pipEl(doc, 'button', {
                type: 'button',
                cls: 'p-tab' + (pipTab === 'quick' ? ' is-on' : ''),
                on: {
                    click: () => {
                        pipTab = 'quick';
                        renderPipContent();
                    }
                }
            }, '2 快捷'), pipEl(doc, 'button', {
                type: 'button',
                cls: 'p-tab' + (pipTab === 'toggles' ? ' is-on' : '') + (toggles.length ? ' has-alert' : ''),
                on: {
                    click: () => {
                        pipTab = 'toggles';
                        renderPipContent();
                    }
                }
            }, toggles.length ? `3 开关(${toggles.length})` : '3 开关'), pipEl(doc, 'button', {
                type: 'button',
                cls: 'p-tab' + (pipTab === 'history' ? ' is-on' : ''),
                on: {
                    click: () => {
                        pipTab = 'history';
                        renderPipContent();
                    }
                }
            }, `4 历史(${copyHistory.length})`));
            const body = pipEl(doc, 'div', {
                cls: 'p-body'
            });
            if (pipTab === 'flow') {
                const mode = getResolvedPipFlowMode();
                const modeRow = pipEl(doc, 'div', {
                    cls: 'p-modes'
                }, pipEl(doc, 'button', {
                    type: 'button',
                    cls: 'p-mode' + (mode === 'queue' ? ' is-on' : ''),
                    on: {
                        click: () => {
                            pipFlowMode = 'queue';
                            renderPipContent();
                        }
                    }
                }, `队列 (${execQueue.length})`), pipEl(doc, 'button', {
                    type: 'button',
                    cls: 'p-mode' + (mode === 'rise' ? ' is-on' : ''),
                    on: {
                        click: () => {
                            pipFlowMode = 'rise';
                            renderPipContent();
                        }
                    }
                }, `崛起 · ${getActiveRise().mainTag}`), pipEl(doc, 'button', {
                    type: 'button',
                    cls: 'p-mode' + (mode === 'combo' ? ' is-on' : ''),
                    on: {
                        click: () => {
                            pipFlowMode = 'combo';
                            renderPipContent();
                        }
                    }
                }, '开局连招'));
                body.appendChild(modeRow);
                let title = '',
                    prog = '',
                    pct = 0,
                    cmdText = '',
                    noteText = '',
                    btnLabel = '复制下一条',
                    btnCls = 'p-primary',
                    disabled = false;
                let onNext = null,
                    onPrev = null,
                    onReset = null,
                    accentCls = 'is-cyan';
                if (mode === 'queue') {
                    accentCls = 'is-cyan';
                    const total = execQueue.length;
                    const done = execQueue.filter((x) => x.done).length;
                    title = '临时待执行队列';
                    prog = `${done}/${total}`;
                    pct = total ? Math.round(done / total * 100) : 0;
                    if (total === 0) {
                        cmdText = '队列为空';
                        noteText = '在主页面点击卡片「+」或 Shift+点击复制即可入队';
                        disabled = true;
                        btnLabel = '暂无队列指令';
                    } else {
                        let idx = execQueue.findIndex((x, i) => i >= execQueueCursor && !x.done);
                        if (idx < 0) idx = execQueue.findIndex((x) => !x.done);
                        if (idx < 0) {
                            cmdText = '✓ 队列指令已全部复制完成';
                            noteText = '点击右侧按钮可重来一轮';
                            btnLabel = '重来一轮';
                        } else {
                            cmdText = execQueue[idx].cmd;
                            noteText = execQueue[idx].note || execQueue[idx].name || '';
                            btnLabel = `复制 #${idx+1} (Space)`;
                        }
                        onNext = () => triggerExecQueueNext();
                        onPrev = () => {
                            const prevIdx = execQueueCursor > 0 ? execQueueCursor - 1 : 0;
                            if (execQueue[prevIdx]) {
                                execQueue[prevIdx].done = false;
                                execQueueCursor = prevIdx;
                                renderExecQueue();
                            }
                        };
                        onReset = () => {
                            execQueue.forEach((x) => {
                                x.done = false;
                            });
                            execQueueCursor = 0;
                            renderExecQueue();
                            showToast('已重置临时队列进度');
                        };
                    }
                } else if (mode === 'rise') {
                    accentCls = 'is-gold';
                    btnCls = 'p-primary is-gold';
                    const preset = getActiveRise(),
                        st = getRiseState(preset);
                    const en = preset.steps.filter((_, i) => !st.skipped.has(i)).length;
                    const dn = preset.steps.filter((_, i) => !st.skipped.has(i) && st.done.has(i)).length;
                    title = `${preset.name} (${preset.mainTag})`;
                    prog = `${dn}/${en}`;
                    pct = en ? Math.round(dn / en * 100) : 0;
                    if (en === 0) {
                        cmdText = '所有步骤已跳过';
                        noteText = '回主窗「国家崛起」勾选步骤';
                        disabled = true;
                        btnLabel = '无可复制步骤';
                    } else if (dn >= en) {
                        cmdText = '✓ 本国崛起路线已全部复制完成';
                        noteText = '点击右侧按钮可再来一轮';
                        btnLabel = '再来一轮 (Space)';
                    } else {
                        const nextIdx = (!st.skipped.has(st.cursor) && !st.done.has(st.cursor)) ? st.cursor : findNextRiseIndex(preset, st, st.cursor, true);
                        const step = preset.steps[nextIdx];
                        cmdText = resolveRiseCmd(preset, step);
                        noteText = step.note || resolveCommandNote(cmdText);
                        btnLabel = `复制 #${nextIdx+1} (Space)`;
                    }
                    onNext = () => triggerRiseNext();
                    onPrev = () => risePrevBtn.click();
                    onReset = () => {
                        $('riseResetBtn').click();
                    };
                } else {
                    accentCls = 'is-orange';
                    btnCls = 'p-primary is-orange';
                    const preset = getActiveCombo(),
                        st = getComboState(preset);
                    const en = preset.steps.filter((_, i) => !st.skipped.has(i)).length;
                    const dn = preset.steps.filter((_, i) => !st.skipped.has(i) && st.done.has(i)).length;
                    const cTag = getEffectiveComboTag();
                    title = preset.name + (cTag ? ` [${cTag}]` : '');
                    prog = `${dn}/${en}`;
                    pct = en ? Math.round(dn / en * 100) : 0;
                    if (en === 0) {
                        cmdText = '所有步骤已跳过';
                        noteText = '回主窗「开局连招」勾选步骤';
                        disabled = true;
                        btnLabel = '无可复制步骤';
                    } else if (dn >= en) {
                        cmdText = '✓ 连招已全部复制完成';
                        noteText = '点击右侧按钮可再来一轮';
                        btnLabel = '再来一轮 (Space)';
                    } else {
                        const nextIdx = (!st.skipped.has(st.cursor) && !st.done.has(st.cursor)) ? st.cursor : findNextEnabledIndex(preset, st, st.cursor, true);
                        const step = preset.steps[nextIdx];
                        const res = resolveStepCommand(step, cTag);
                        cmdText = res.full;
                        noteText = getStepNote(step, res.full);
                        btnLabel = `复制 #${nextIdx+1} (Space)`;
                    }
                    onNext = () => triggerComboNext();
                    onPrev = () => comboPrevBtn.click();
                    onReset = () => {
                        $('comboResetBtn').click();
                    };
                }
                body.appendChild(pipEl(doc, 'div', {
                    cls: `p-card ${accentCls}`
                }, pipEl(doc, 'div', {
                    cls: 'p-card-head'
                }, pipEl(doc, 'span', {
                    cls: 'p-card-title'
                }, title), pipEl(doc, 'span', {
                    cls: 'p-prog-txt'
                }, prog)), pipEl(doc, 'div', {
                    cls: 'p-bar'
                }, pipEl(doc, 'div', {
                    cls: 'p-bar-fill',
                    css: `width:${pct}%`
                })), pipEl(doc, 'code', {
                    cls: 'p-cmd',
                    title: '点击直接复制当前指令',
                    on: {
                        click: () => {
                            if (!disabled && onNext) onNext();
                        }
                    }
                }, cmdText), pipEl(doc, 'div', {
                    cls: 'p-note'
                }, buildRichEffectFrag(noteText, null)), pipEl(doc, 'div', {
                    cls: 'p-acts'
                }, pipEl(doc, 'button', {
                    type: 'button',
                    cls: 'p-sec',
                    disabled: !onPrev,
                    title: '上一步',
                    on: {
                        click: () => {
                            if (onPrev) onPrev();
                        }
                    }
                }, '← 上一步'), pipEl(doc, 'button', {
                    type: 'button',
                    cls: 'p-sec',
                    disabled: !onReset,
                    title: '重置进度',
                    on: {
                        click: () => {
                            if (onReset) onReset();
                        }
                    }
                }, '↻ 重置'), pipEl(doc, 'button', {
                    type: 'button',
                    cls: btnCls,
                    disabled,
                    on: {
                        click: () => {
                            if (onNext) onNext();
                        }
                    }
                }, btnLabel))));
            } else if (pipTab === 'quick') {
                const qList = [];
                if (tagVal) {
                    const cn = COUNTRY_TAG_MAP[tagVal] || tagVal;
                    qList.push({
                        label: `切国 ${cn}`,
                        cmd: `tag ${tagVal}`,
                        cls: 'is-tag'
                    }, {
                        label: `吞并 ${cn}`,
                        cmd: `integrate ${tagVal}`,
                        cls: 'is-tag'
                    }, {
                        label: `砸彗星 ${cn}`,
                        cmd: `event 5060 ${tagVal}`,
                        cls: 'is-tag'
                    }, {
                        label: `清 ${cn} AE`,
                        cmd: `clearae ${tagVal}`,
                        cls: 'is-tag'
                    });
                }
                if (provVal) {
                    const pn = PROV_NAME_MAP[provVal] || `省${provVal}`;
                    qList.push({
                        label: `割地 ${pn}`,
                        cmd: `own_core ${provVal}`,
                        cls: 'is-prov'
                    }, {
                        label: `3级贸易中心 ${pn}`,
                        cmd: `center_of_trade 3 ${provVal}`,
                        cls: 'is-prov'
                    }, {
                        label: `同化 ${pn}`,
                        cmd: `assimilate ${provVal}`,
                        cls: 'is-prov'
                    });
                }
                qList.push({
                    label: '切换外交接受',
                    cmd: 'yesman',
                    isToggle: true
                }, {
                    label: '切换未知地域',
                    cmd: 'ti',
                    isToggle: true
                }, {
                    label: '切换迷雾',
                    cmd: 'fow',
                    isToggle: true
                }, {
                    label: '满战分',
                    cmd: 'winwars'
                }, {
                    label: '查ID/Tag',
                    cmd: 'debug_mode',
                    isToggle: true
                }, {
                    label: '+5000钱',
                    cmd: 'cash 5000'
                }, {
                    label: '+5万人力',
                    cmd: 'manpower 50'
                }, {
                    label: '三类君主点数',
                    cmd: 'powerpoints'
                }, {
                    label: '稳定 +3',
                    cmd: 'stability 3'
                }, {
                    label: '清腐败',
                    cmd: 'corrupt 0'
                }, {
                    label: '单项为 6 的继承人',
                    cmd: 'event 9469'
                }, {
                    label: '送走君主',
                    cmd: 'die'
                });
                body.appendChild(pipEl(doc, 'div', {
                    cls: 'p-grid'
                }, qList.map((q) => {
                    const isOn = q.isToggle && activeToggleCmds.has(q.cmd);
                    return pipEl(doc, 'button', {
                        type: 'button',
                        cls: 'p-qbtn' + (q.cls ? ` ${q.cls}` : '') + (isOn ? ' is-toggle-on' : ''),
                        title: q.cmd,
                        on: {
                            click: async () => {
                                try {
                                    await copyText(q.cmd);
                                    pushHistory(q.cmd, resolveCommandNote(q.cmd));
                                    showToast(`已复制：${q.cmd}`);
                                } catch (_) {
                                    showToast('复制失败', true);
                                }
                            }
                        }
                    }, pipEl(doc, 'span', {
                        cls: 'p-qlbl'
                    }, q.label + (isOn ? ' · 开' : '')), pipEl(doc, 'code', null, q.cmd));
                })));
            } else if (pipTab === 'toggles') {
                if (!toggles.length) {
                    body.appendChild(pipEl(doc, 'div', {
                        cls: 'p-empty'
                    }, '当前没有已开启的开关类指令 ✓复制 yesman / fast_colonize / ti / fow 等开关指令后会自动在此提醒防忘关。'));
                } else {
                    body.appendChild(pipEl(doc, 'div', {
                        cls: 'p-list'
                    }, toggles.map((cmd) => pipEl(doc, 'div', {
                        cls: 'p-row'
                    }, pipEl(doc, 'div', {
                        cls: 'p-row-info'
                    }, pipEl(doc, 'code', null, cmd), pipEl(doc, 'span', null, TOGGLE_DESC_MAP[cmd] || '控制台开关指令')), pipEl(doc, 'button', {
                        type: 'button',
                        cls: 'p-mini is-green',
                        on: {
                            click: async () => {
                                try {
                                    await copyText(cmd);
                                    pushHistory(cmd, `关闭开关：${TOGGLE_DESC_MAP[cmd]||cmd}`, {
                                        trackToggle: false,
                                        trackUsage: false
                                    });
                                    activeToggleCmds.delete(cmd);
                                    syncToggleBadges(cmd);
                                    renderToggleGuard();
                                    showToast(`已复制「${cmd}」，粘贴回控制台即可关闭`);
                                } catch (_) {
                                    showToast('复制失败', true);
                                }
                            }
                        }
                    }, '复制关闭')))));
                }
            } else {
                const list = copyHistory.slice(0, 10);
                if (!list.length) {
                    body.appendChild(pipEl(doc, 'div', {
                        cls: 'p-empty'
                    }, '暂无最近复制记录'));
                } else {
                    body.appendChild(pipEl(doc, 'div', {
                        cls: 'p-list'
                    }, list.map((entry) => pipEl(doc, 'div', {
                        cls: 'p-row'
                    }, pipEl(doc, 'div', {
                        cls: 'p-row-info'
                    }, pipEl(doc, 'code', null, entry.cmd), pipEl(doc, 'span', null, buildRichEffectFrag(entry.note || resolveCommandNote(entry.cmd), null))), pipEl(doc, 'button', {
                        type: 'button',
                        cls: 'p-mini is-accent',
                        on: {
                            click: async () => {
                                try {
                                    await copyText(entry.cmd);
                                    pushHistory(entry.cmd, entry.note || '');
                                    showToast(`已复制：${entry.cmd}`);
                                } catch (_) {
                                    showToast('复制失败', true);
                                }
                            }
                        }
                    }, '复制')))));
                }
            }
            const foot = pipEl(doc, 'div', {
                cls: 'p-foot'
            }, pipStatusEl || pipEl(doc, 'span', {
                cls: 'p-status'
            }, pipIsFallback ? '独立迷你窗模式 · Space 推进 · 1~4 切页' : '真·置顶模式 · Space 推进 · 1~4 切页 · Esc 关闭'));
            pipStatusEl = foot.firstChild;
            root.replaceChildren(head, tabs, body, foot);
        }

        function schedulePipSync() {
            if (!activePipWin || activePipWin.closed) return;
            if (pipRaf) return;
            pipRaf = requestAnimationFrame(() => {
                pipRaf = 0;
                renderPipContent();
            });
        }

        function showPipToast(msg, isWarn) {
            if (!activePipWin || activePipWin.closed || !pipStatusEl) return;
            pipStatusEl.textContent = msg;
            pipStatusEl.className = 'p-status ' + (isWarn ? 'is-warn' : 'is-ok');
            clearTimeout(pipStatusTimer);
            pipStatusTimer = setTimeout(() => {
                if (pipStatusEl) {
                    pipStatusEl.textContent = pipIsFallback ? '独立迷你窗模式 · Space 推进 · 1~4 切页' : '真·置顶模式 · Space 推进 · 1~4 切页 · Esc 关闭';
                    pipStatusEl.className = 'p-status';
                }
            }, 2400);
        }
        const PIP_STYLES = `*{box-sizing:border-box}html,body{margin:0;padding:0;height:100%;background:#0e1017;color:#fff;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif;overflow:hidden;user-select:none}#pipRoot{display:flex;flex-direction:column;height:100%;background:radial-gradient(circle at top left,rgba(10,132,255,0.14),transparent 55%),#0e1017}.p-head{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 10px;border-bottom:1px solid rgba(255,255,255,0.08);background:rgba(255,255,255,0.02);flex-shrink:0}.p-brand{display:flex;align-items:center;gap:6px;min-width:0;font-size:12.5px}.p-dot{width:8px;height:8px;border-radius:50%;background:#64D2FF;box-shadow:0 0 8px #64D2FF;flex-shrink:0}.p-pill{font-family:ui-monospace,Consolas,monospace;font-size:10.5px;font-weight:700;padding:1px 6px;border-radius:999px;white-space:nowrap}.p-pill.is-tag{background:rgba(255,214,10,0.18);color:#FFE57F;border:1px solid rgba(255,214,10,0.4)}.p-pill.is-prov{background:rgba(100,210,255,0.16);color:#8AE1FF;border:1px solid rgba(100,210,255,0.4)}.p-hacts{display:flex;align-items:center;gap:4px;flex-shrink:0}.p-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:6px 10px 4px;flex-shrink:0}.p-tab{border:1px solid rgba(255,255,255,0.08);background:rgba(255,255,255,0.04);color:rgba(235,235,245,0.7);border-radius:8px;padding:4px 4px;font-size:11.2px;font-weight:600;font-family:inherit;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.p-tab:hover{background:rgba(255,255,255,0.1);color:#fff}.p-tab.is-on{background:rgba(10,132,255,0.24);border-color:rgba(100,210,255,0.55);color:#fff}.p-tab.has-alert{border-color:rgba(50,215,75,0.55);color:#A6F4C5}.p-body{flex:1;min-height:0;overflow-y:auto;padding:6px 10px 8px;display:flex;flex-direction:column;gap:7px}.p-modes{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}.p-mode{border:1px solid rgba(255,255,255,0.09);background:rgba(255,255,255,0.04);color:rgba(235,235,245,0.72);border-radius:7px;padding:3px 5px;font-size:11px;font-family:inherit;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.p-mode.is-on{background:rgba(255,214,10,0.18);border-color:rgba(255,214,10,0.55);color:#FFE57F;font-weight:600}.p-card{display:flex;flex-direction:column;gap:6px;padding:10px;border-radius:14px;background:rgba(255,255,255,0.045);border:none;box-shadow:inset 0 1px 0 rgba(255,255,255,0.065),0 8px 20px -10px rgba(0,0,0,0.75)}.p-card.is-gold{background:linear-gradient(145deg,rgba(255,214,10,0.11),rgba(255,255,255,0.035))}.p-card.is-cyan{background:linear-gradient(145deg,rgba(100,210,255,0.11),rgba(255,255,255,0.035))}.p-card.is-orange{background:linear-gradient(145deg,rgba(255,159,10,0.11),rgba(255,255,255,0.035))}.p-card-head{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12px}.p-card-title{font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.p-prog-txt{font-family:ui-monospace,Consolas,monospace;font-size:11px;color:rgba(235,235,245,0.7);flex-shrink:0}.p-bar{height:4px;border-radius:999px;background:rgba(255,255,255,0.1);overflow:hidden}.p-bar-fill{height:100%;background:linear-gradient(90deg,#0A84FF,#32D74B);transition:width 0.18s}.p-cmd{display:block;font-family:"JetBrains Mono",ui-monospace,Consolas,monospace;font-size:13.5px;font-weight:700;color:#A6E22E;background:rgba(0,0,0,0.55);border:none;box-shadow:inset 0 2px 5px rgba(0,0,0,0.5);border-radius:9px;padding:7px 9px;word-break:break-all;cursor:pointer;user-select:text}.p-cmd:hover{border-color:rgba(100,210,255,0.55)}.p-note{font-size:11.4px;color:rgba(235,235,245,0.76);line-height:1.4}.p-acts{display:flex;align-items:center;gap:5px;margin-top:2px}.p-sec{border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.06);color:rgba(235,235,245,0.85);border-radius:9px;padding:6px 8px;font-size:11.5px;font-family:inherit;cursor:pointer;flex-shrink:0}.p-sec:hover:not(:disabled){background:rgba(255,255,255,0.14);color:#fff}.p-sec:disabled{opacity:0.35;cursor:not-allowed}.p-primary{flex:1;border:1px solid rgba(10,132,255,0.65);background:rgba(10,132,255,0.28);color:#fff;border-radius:9px;padding:6px 10px;font-size:12.4px;font-weight:700;font-family:inherit;cursor:pointer}.p-primary:hover:not(:disabled){background:#0A84FF}.p-primary.is-gold{background:rgba(255,159,10,0.28);border-color:rgba(255,214,10,0.65);color:#FFE57F}.p-primary.is-gold:hover:not(:disabled){background:#FF9F0A;color:#000}.p-primary.is-orange{background:rgba(255,159,10,0.26);border-color:rgba(255,159,10,0.65);color:#FFD082}.p-primary.is-orange:hover:not(:disabled){background:#FF9F0A;color:#000}.p-primary:disabled{opacity:0.4;cursor:not-allowed}.p-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}.p-qbtn{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:6px 7px;border-radius:10px;border:none;background:rgba(255,255,255,0.055);box-shadow:inset 0 1px 0 rgba(255,255,255,0.06);color:#fff;cursor:pointer;text-align:left;font-family:inherit;min-width:0}.p-qbtn:hover{background:rgba(10,132,255,0.24);border-color:rgba(100,210,255,0.55)}.p-qbtn.is-tag{border-color:rgba(255,214,10,0.35);background:rgba(255,214,10,0.08)}.p-qbtn.is-prov{border-color:rgba(100,210,255,0.35);background:rgba(100,210,255,0.08)}.p-qbtn.is-toggle-on{border-color:rgba(50,215,75,0.7);background:rgba(50,215,75,0.16)}.p-qlbl{font-size:11.2px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;width:100%}.p-qbtn code{font-family:ui-monospace,Consolas,monospace;font-size:10.2px;color:#A6E22E;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;width:100%}.p-list{display:flex;flex-direction:column;gap:5px}.p-row{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;border-radius:10px;background:rgba(255,255,255,0.045);border:none;box-shadow:inset 0 1px 0 rgba(255,255,255,0.055)}.p-row-info{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.p-row-info code{font-family:ui-monospace,Consolas,monospace;font-size:12px;color:#A6E22E;word-break:break-all}.p-row-info span{font-size:10.6px;color:rgba(235,235,245,0.68);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.p-mini{border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.07);color:#fff;border-radius:7px;padding:3px 7px;font-size:11px;font-family:inherit;cursor:pointer;flex-shrink:0}.p-mini:hover{background:rgba(255,255,255,0.18)}.p-mini.is-close:hover{background:rgba(255,69,58,0.4);border-color:rgba(255,69,58,0.7)}.p-mini.is-green{background:rgba(50,215,75,0.18);border-color:rgba(50,215,75,0.55);color:#A6F4C5}.p-mini.is-green:hover{background:#32D74B;color:#000}.p-mini.is-accent{background:rgba(10,132,255,0.22);border-color:rgba(10,132,255,0.55);color:#9ED0FF}.p-mini.is-accent:hover{background:#0A84FF;color:#fff}.p-empty{padding:18px 10px;text-align:center;font-size:12px;color:rgba(235,235,245,0.62);line-height:1.6;white-space:pre-line}.p-foot{padding:5px 10px;border-top:1px solid rgba(255,255,255,0.08);background:rgba(0,0,0,0.35);flex-shrink:0}.p-status{display:block;font-size:11px;color:rgba(235,235,245,0.62);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.p-status.is-ok{color:#A6F4C5;font-weight:600}.p-status.is-warn{color:#FFD1CE;font-weight:600}`;
        async function openOrTogglePip(opts = {}) {
            if (opts.tab) pipTab = opts.tab;
            if (opts.mode) pipFlowMode = opts.mode;
            if (activePipWin && !activePipWin.closed) {
                if (opts.toggleOnly) {
                    closePipWindow();
                    showToast('已关闭置顶悬浮窗');
                    return;
                }
                renderPipContent();
                try {
                    activePipWin.focus();
                } catch (_) {}
                return;
            }
            let w = null;
            pipIsFallback = false;
            if ('documentPictureInPicture' in window && window.documentPictureInPicture && typeof window.documentPictureInPicture.requestWindow === 'function') {
                try {
                    w = await window.documentPictureInPicture.requestWindow({
                        width: 420,
                        height: 312
                    });
                } catch (_) {
                    w = null;
                }
            }
            if (!w) {
                try {
                    w = window.open('', '_blank', 'popup=yes,width=420,height=320,left=60,top=60');
                    if (w) {
                        pipIsFallback = true;
                        try {
                            w.opener = null;
                        } catch (_) {}
                    }
                } catch (_) {
                    w = null;
                }
            }
            if (!w) {
                showToast('无法打开悬浮窗：请使用 Chrome / Edge 浏览器并允许弹出窗口', true);
                return;
            }
            activePipWin = w;
            const doc = w.document;
            doc.title = 'EU4 置顶控制台浮窗';
            const styleEl = doc.createElement('style');
            styleEl.textContent = PIP_STYLES + '.val-num.is-pos{color:#46F06B!important}.val-num.is-neg{color:#FF6B63!important}';
            doc.head.replaceChildren(styleEl);
            const root = doc.createElement('div');
            root.id = 'pipRoot';
            doc.body.replaceChildren(root);
            pipStatusEl = null;
            onPipSyncHook = schedulePipSync;
            onPipToastHook = showPipToast;
            const onPipClose = () => {
                if (activePipWin === w) {
                    activePipWin = null;
                    pipStatusEl = null;
                    clearTimeout(pipStatusTimer);
                    onPipSyncHook = null;
                    onPipToastHook = null;
                    syncPipButtons();
                }
            };
            w.addEventListener('pagehide', onPipClose, {
                once: true
            });
            w.addEventListener('keydown', (ev) => {
                if (ev.repeat || ev.isComposing) return;
                if (ev.key === 'Escape') {
                    ev.preventDefault();
                    closePipWindow();
                    return;
                }
                if (ev.key === ' ' && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
                    ev.preventDefault();
                    const mode = getResolvedPipFlowMode();
                    if (mode === 'queue' && execQueue.length > 0) triggerExecQueueNext();
                    else if (mode === 'rise') triggerRiseNext();
                    else if (mode === 'combo') triggerComboNext();
                    return;
                }
                if (!ev.ctrlKey && !ev.metaKey && !ev.altKey) {
                    if (ev.key === '1') {
                        pipTab = 'flow';
                        renderPipContent();
                    } else if (ev.key === '2') {
                        pipTab = 'quick';
                        renderPipContent();
                    } else if (ev.key === '3') {
                        pipTab = 'toggles';
                        renderPipContent();
                    } else if (ev.key === '4') {
                        pipTab = 'history';
                        renderPipContent();
                    }
                }
            });
            syncPipButtons();
            renderPipContent();
            showToast(pipIsFallback ? '当前环境不支持系统级置顶，已以独立迷你浮窗打开（Chrome/Edge + HTTPS 可真置顶）' : '已开启真·置顶悬浮窗（无边框窗口玩 EU4 可始终置顶）');
        }
        if (openPipBtn) openPipBtn.addEventListener('click', () => openOrTogglePip({
            toggleOnly: true
        }));
        const risePipBtn = $('risePipBtn');
        if (risePipBtn) risePipBtn.addEventListener('click', () => {
            closeAllModals();
            riseDock.classList.add('is-open');
            renderRiseDock();
            openOrTogglePip({
                tab: 'flow',
                mode: 'rise'
            });
        });
        const comboPipBtn = $('comboPipBtn');
        if (comboPipBtn) comboPipBtn.addEventListener('click', () => {
            closeAllModals();
            comboDock.classList.add('is-open');
            renderComboDock();
            openOrTogglePip({
                tab: 'flow',
                mode: 'combo'
            });
        });
        const queuePipBtn = $('queuePipBtn');
        if (queuePipBtn) queuePipBtn.addEventListener('click', () => openOrTogglePip({
            tab: 'flow',
            mode: 'queue'
        }));
        const comboDockPipBtn = $('comboDockPipBtn');
        if (comboDockPipBtn) comboDockPipBtn.addEventListener('click', () => openOrTogglePip({
            tab: 'flow',
            mode: 'combo'
        }));
        const riseDockPipBtn = $('riseDockPipBtn');
        if (riseDockPipBtn) riseDockPipBtn.addEventListener('click', () => openOrTogglePip({
            tab: 'flow',
            mode: 'rise'
        }));
        window.addEventListener('pagehide', closePipWindow);
        const IDEA_GROUPS_DB = __D.IDEA_GROUPS_DB;
        const IDEA_GROUP_BY_ID = Object.fromEntries(IDEA_GROUPS_DB.map((g) => [g.id, g]));
        const POLICIES_DB = __D.POLICIES_DB;
        const IDEA_PRESETS_DB = [{
            "id": "wc",
            "name": "球长速吃 (WC)",
            "ideas": ["diplomatic_ideas", "administrative_ideas", "religious_ideas", "offensive_ideas", "influence_ideas", "humanist_ideas", "quality_ideas", "quantity_ideas"]
        }, {
            "id": "space",
            "name": "德意志太空军",
            "ideas": ["innovativeness_ideas", "quality_ideas", "economic_ideas", "offensive_ideas", "diplomatic_ideas", "administrative_ideas", "religious_ideas", "defensive_ideas"]
        }, {
            "id": "tall",
            "name": "极致种地流",
            "ideas": ["infrastructure_ideas", "quantity_ideas", "trade_ideas", "economic_ideas", "quality_ideas", "innovativeness_ideas", "court_ideas", "offensive_ideas"]
        }, {
            "id": "colonial",
            "name": "大航海殖民",
            "ideas": ["exploration_ideas", "expansion_ideas", "trade_ideas", "quality_ideas", "administrative_ideas", "diplomatic_ideas", "offensive_ideas", "maritime_ideas"]
        }, {
            "id": "vassal",
            "name": "附庸联统流",
            "ideas": ["diplomatic_ideas", "administrative_ideas", "influence_ideas", "offensive_ideas", "religious_ideas", "quality_ideas", "court_ideas", "humanist_ideas"]
        }, {
            "id": "horde",
            "name": "游牧烧地流",
            "ideas": ["horde_gov_ideas", "diplomatic_ideas", "administrative_ideas", "humanist_ideas", "offensive_ideas", "trade_ideas", "spy_ideas", "quality_ideas"]
        }];
        const IDEA_SLOT_TECHS = [5, 7, 10, 14, 18, 22, 26, 29];
        const IDEA_STAT_META = [
            ['disc', '训练度', '%', 1, 'is-gold'],
            ['morale', '陆军士气', '%', 1, 'is-gold'],
            ['infCa', '步兵战力', '%', 1, 'is-gold'],
            ['cavCa', '骑兵战力', '%', 1, 'is-gold'],
            ['artCa', '炮兵战力', '%', 1, 'is-gold'],
            ['siege', '围城能力', '%', 1, 'is-gold'],
            ['mp', '全国人力', '%', 1, ''],
            ['fl', '陆军上限', '%', 1, ''],
            ['ccr', '造核花费', '%', -1, 'is-purple'],
            ['annex', '外交吞并花费', '%', -1, 'is-purple'],
            ['pwsc', '省份战争分数花费', '%', -1, 'is-purple'],
            ['ae', 'AE 影响', '%', -1, 'is-purple'],
            ['devCost', '发展度花费', '%', -1, 'is-cyan'],
            ['goods', '商品产出', '%', 1, 'is-cyan'],
            ['tradeEff', '贸易效率', '%', 1, 'is-cyan'],
            ['dipRep', '外交声誉', '', 1, 'is-cyan'],
            ['impRel', '改善关系', '%', 1, ''],
            ['missStr', '传教力量', '%', 1, ''],
            ['unrest', '全国叛乱度', '', -1, ''],
            ['techCost', '全类科技花费', '%', -1, ''],
            ['advCost', '全类顾问花费', '%', -1, ''],
            ['govCap', '行政容量', '%', 1, ''],
            ["tax","国家税收修正","%",1,""],
            ["prodEff","生产效率","%",1,""],
            ["march","移动速度","%",1,""],
            ["armyUp","陆军维护费修正","%",-1,""],
            ["armCost","部队花费","%",-1,""],
            ["recover","人力恢复速度","%",1,""],
            ["fort","要塞防御","%",1,""],
            ["attr","陆军损耗","%",-1,""],
            ["leader","将领围城","",1,""],
            ["siegeMax","最大围城炮兵等级","",1,""],
            ["shockTaken","所受冲击伤害","%",-1,""],
            ["fireTaken","所受火力伤害","%",-1,""],
            ["morTaken","受到士气伤害","%",-1,""],
            ["mercDisc","雇佣兵训练度","%",1,""],
            ["mercMP","雇佣兵人力","%",1,""],
            ["cavRatio","骑兵比例上限","%",1,""],
            ["cavCost","骑兵花费","%",-1,""],
            ["heavy","重型船只作战能力","%",1,""],
            ["galley","桨帆船作战能力","%",1,""],
            ["dur","船只耐久度","%",1,""],
            ["navMor","海军士气","%",1,""],
            ["width","全局海军接战宽度","%",1,""],
            ["navLimit","海军上限","%",1,""],
            ["sailors","国家水手修正","%",1,""],
            ["blockade","封锁效率","%",1,""],
            ["shipCost","船只花费","%",-1,""],
            ["settle","全局移民增长","",1,""],
            ["colonist","殖民者","",1,""],
            ["range","殖民范围","%",1,""],
            ["merchant","商人团","",1,""],
            ["tradePow","全局贸易力量","%",1,""],
            ["steer","贸易引导修正","%",1,""],
            ["diplomat","外交官","",1,""],
            ["relation","外交关系限额","",1,""],
            ["liberty","属国独立倾向","%",-1,""],
            ["trueMP","正统信仰省份人力","%",1,""],
            ["religWar","对异教的战争分数","%",-1,""],
            ["mission","传教士","",1,""],
            ["unity","宗教统一","%",1,""],
            ["culture","转变文化花费","%",-1,""],
            ["years","分离主义年数","",-1,""],
            ["build","建筑花费","%",-1,""],
            ["stab","稳定度花费","%",-1,""],
            ["idea","理念花费","%",-1,""],
            ["admTech","行政科技花费","%",-1,""],
            ["dipTech","外交科技花费","%",-1,""],
            ["milTech","军事科技花费","%",-1,""],
            ["admAdv","行政顾问花费","%",-1,""],
            ["dipAdv","外交顾问花费","%",-1,""],
            ["milAdv","军事顾问花费","%",-1,""],
            ["reform","改革进度增长","%",1,""],
            ["interest","年利息","",-1,""]
        ];
        const openIdeaPlannerBtn = $('openIdeaPlannerBtn'),
            ideaPlannerOverlay = $('ideaPlannerOverlay');
        const ideaPresetBar = $('ideaPresetBar'),
            ideaSlotsGrid = $('ideaSlotsGrid'),
            ideaSlotCount = $('ideaSlotCount');
        const ideaRule50Chk = $('ideaRule50Chk'),
            ideaPickerRoot = $('ideaPickerRoot'),
            ideaStatsGrid = $('ideaStatsGrid');
        const ideaPolBudget = $('ideaPolBudget'),
            ideaPolCount = $('ideaPolCount'),
            ideaPolicyList = $('ideaPolicyList');
        const ideaWithTechChk = $('ideaWithTechChk'),
            ideaUseGlobalTagChk = $('ideaUseGlobalTagChk');
        const ideaCmdPreview = $('ideaCmdPreview'),
            ideaTechHint = $('ideaTechHint');
        let selectedIdeas, enabledPolicies, ideaRule50, ideaWithTech, ideaUseGlobalTag;

        function applyPlanner(p) {
            selectedIdeas = p.ideas.slice();
            enabledPolicies = new Set(p.policies);
            ideaRule50 = p.rule50;
            ideaWithTech = p.withTech;
            ideaUseGlobalTag = p.useGlobalTag;
            if (ideaRule50Chk) ideaRule50Chk.checked = ideaRule50;
            if (ideaWithTechChk) ideaWithTechChk.checked = ideaWithTech;
            if (ideaUseGlobalTagChk) ideaUseGlobalTagChk.checked = ideaUseGlobalTag;
        }
        applyPlanner(plannerPrefs(loadStorage(STORAGE_KEYS.ideaPlanner, null)));

        function snapshotPlanner() {
            return plannerPrefs({
                ideas: selectedIdeas,
                policies: Array.from(enabledPolicies),
                rule50: ideaRule50,
                withTech: ideaWithTech,
                useGlobalTag: ideaUseGlobalTag
            });
        }

        function persistIdeaPlanner() {
            saveStorage(STORAGE_KEYS.ideaPlanner, snapshotPlanner());
        }

        function getUnlockedPolicies() {
            const set = new Set(selectedIdeas);
            return POLICIES_DB.filter((p) => set.has(p.a) && set.has(p.b)).sort((x, y) => y.rank - x.rank);
        }

        function canAddIdeaGroup(g) {
            if (selectedIdeas.includes(g.id) || selectedIdeas.length >= 8) return false;
            if (!ideaRule50) return true;
            if (selectedIdeas.length === 0) return true;
            const sameCat = selectedIdeas.filter((id) => IDEA_GROUP_BY_ID[id] && IDEA_GROUP_BY_ID[id].cat === g.cat).length;
            return 2 * sameCat <= selectedIdeas.length;
        }

        function autoSelectTopPolicies(silent = false) {
            const unlocked = getUnlockedPolicies();
            const next = new Set();
            const cnt = {
                adm: 0,
                dip: 0,
                mil: 0
            };
            unlocked.forEach((p) => {
                if (cnt[p.cat] < policyLimit(selectedIdeas,p.cat)) {
                    next.add(p.id);
                    cnt[p.cat]++;
                }
            });
            enabledPolicies = next;
            persistIdeaPlanner();
            renderIdeaPlanner();
            if (!silent) showToast(`已按推荐顺序勾选 ${next.size} 项政策`);
        }

        function buildIdeaCommands() {
            const cmds = [];
            if (!selectedIdeas.length || (ideaUseGlobalTag && (!globalLinkEnabled || !globalTag))) return cmds;
            const needTech = IDEA_SLOT_TECHS[selectedIdeas.length - 1] || 5;
            const delta = Math.max(0, needTech - 3);
            if (ideaWithTech && delta > 0 && !ideaUseGlobalTag) {
                cmds.push({
                    cmd: `tech ${delta}`,
                    note: `假定当前行政科技为 3，三项科技各加 ${delta} 级。命令只作用于当前操控国。`
                });
            }
            const tagSuffix = (ideaUseGlobalTag && globalLinkEnabled && globalTag) ? ` ${globalTag}` : '';
            selectedIdeas.forEach((id, idx) => {
                const g = IDEA_GROUP_BY_ID[id];
                cmds.push({
                    cmd: `add_idea_group ${id}${tagSuffix}`,
                    note: `第 ${idx+1} 槽 · 解锁${g?g.name:id}理念`
                });
            });
            return cmds;
        }

        function renderIdeaPlanner() {
            if (!ideaSlotsGrid) return;
            const unlocked = getUnlockedPolicies();
            
            const policyCats = new Map(unlocked.map(p => [p.id,p.cat]));
            const used = {adm:0,dip:0,mil:0};
            for (const id of enabledPolicies) {
                const cat = policyCats.get(id);
                if (!cat || ++used[cat] > policyLimit(selectedIdeas,cat)) enabledPolicies.delete(id);
            }
            ideaSlotCount.textContent = String(selectedIdeas.length);
            ideaPresetBar.replaceChildren(...IDEA_PRESETS_DB.map((pre) => el('button', {
                type: 'button',
                cls: 'calc-pill' + (selectedIdeas.length === pre.ideas.length && pre.ideas.every((id, i) => selectedIdeas[i] === id) ? ' is-active' : ''),
                on: {
                    click: () => {
                        selectedIdeas = [...pre.ideas];
                        autoSelectTopPolicies(true);
                        showToast(`已套用「${pre.name}」8 组理念与推荐政策`);
                    }
                }
            }, pre.name)));
            const slotEls = [];
            for (let i = 0; i < 8; i++) {
                const id = selectedIdeas[i];
                const g = id ? IDEA_GROUP_BY_ID[id] : null;
                if (g) {
                    slotEls.push(el('button', {
                        type: 'button',
                        cls: `idea-slot is-filled is-${g.cat}`,
                        title: `点击移除「${g.name}理念」`,
                        on: {
                            click: () => {
                                selectedIdeas = selectedIdeas.filter((x) => x !== id);
                                persistIdeaPlanner();
                                renderIdeaPlanner();
                            }
                        }
                    }, el('span', {
                        cls: 'idea-slot-k'
                    }, `#${i+1} · 行${IDEA_SLOT_TECHS[i]}`), el('span', {
                        cls: 'idea-slot-n'
                    }, `${g.name} ✕`)));
                } else {
                    slotEls.push(el('div', {
                        cls: 'idea-slot',
                        css: 'cursor:default;'
                    }, el('span', {
                        cls: 'idea-slot-k'
                    }, `#${i+1} · 行${IDEA_SLOT_TECHS[i]}`), el('span', {
                        cls: 'idea-slot-n'
                    }, '空槽位')));
                }
            }
            ideaSlotsGrid.replaceChildren(...slotEls);
            const catDefs = [
                ['adm', '行政理念 (ADM · 7组)'],
                ['dip', '外交理念 (DIP · 7组)'],
                ['mil', '军事理念 (MIL · 11组)']
            ];
            ideaPickerRoot.replaceChildren(...catDefs.map(([catKey, catTitle]) => {
                const groups = IDEA_GROUPS_DB.filter((g) => g.cat === catKey);
                const chosenCnt = groups.filter((g) => selectedIdeas.includes(g.id)).length;
                return el('div', {
                    cls: 'idea-cat-group'
                }, el('div', {
                    cls: `idea-cat-lbl is-${catKey}`
                }, el('span', null, catTitle), el('span', null, `已选 ${chosenCnt}`)), el('div', {
                    cls: 'idea-pick-grid'
                }, ...groups.map((g) => {
                    const isSel = selectedIdeas.includes(g.id);
                    const disabled = !isSel && !canAddIdeaGroup(g);
                    return el('button', {
                        type: 'button',
                        cls: `idea-pick-btn is-${catKey}` + (isSel ? ' is-sel' : ''),
                        disabled,
                        title: `${g.name}理念 (${g.id})：${g.short}`,
                        on: {
                            click: () => {
                                if (isSel) selectedIdeas = selectedIdeas.filter((x) => x !== g.id);
                                else if (canAddIdeaGroup(g)) selectedIdeas.push(g.id);
                                persistIdeaPlanner();
                                renderIdeaPlanner();
                            }
                        }
                    }, el('span', {
                        cls: 'idea-pick-name'
                    }, g.name), el('span', {
                        cls: 'idea-pick-sub'
                    }, buildRichEffectFrag(g.short, null)));
                })));
            }));
            const totals = Object.create(null);
            const addMods = (m) => {
                if (!m) return;
                for (const [k, v] of Object.entries(m)) totals[k] = (totals[k] || 0) + v;
            };
            selectedIdeas.forEach((id) => {
                const g = IDEA_GROUP_BY_ID[id];
                if (g) addMods(g.mods);
            });
            const polCnt = {
                adm: 0,
                dip: 0,
                mil: 0
            };
            unlocked.forEach((p) => {
                if (enabledPolicies.has(p.id)) {
                    polCnt[p.cat]++;
                    addMods(p.mods);
                }
            });
            const freeSlots = selectedIdeas.includes('innovativeness_ideas') ? 2 : 1;
            const monthly = ['adm','dip','mil'].map(cat=>Math.max(0,polCnt[cat]-freeSlots));
            ideaPolBudget.textContent = `政策槽 行 ${polCnt.adm}/3 · 外 ${polCnt.dip}/${policyLimit(selectedIdeas,'dip')} · 军 ${polCnt.mil}/3 ｜ 每类免费 ${freeSlots} ｜ 月耗（行/外/军）${monthly.join('/')}`;
            ideaPolCount.textContent = `${unlocked.length} 可用 / ${enabledPolicies.size} 已启`;
            const activeStats = IDEA_STAT_META.filter(([k]) => totals[k] && Math.abs(totals[k]) > 0.001);
            if (!activeStats.length) {
                ideaStatsGrid.replaceChildren(el('p', {
                    css: 'grid-column:1/-1;margin:0.2rem 0;font-size:12px;color:var(--text-muted);'
                }, '请在左侧选择至少 1 个理念组，此处将实时汇总军事战力、造核吞并、种地与经济总加成。'));
            } else {
                ideaStatsGrid.replaceChildren(...activeStats.map(([k, lbl, unit, goodDir, valCls]) => {
                    const raw = totals[k];
                    const fmt = (raw > 0 ? '+' : '') + (Number.isInteger(raw) ? String(raw) : Number(raw.toFixed(4)).toString()) + unit;
                    const isHighlight = (goodDir > 0 && raw >= 15) || (goodDir < 0 && raw <= -15) || (k === 'disc' && raw >= 10);
                    return el('div', {
                        cls: 'idea-stat-card' + (isHighlight ? ' is-hi' : '')
                    }, el('span', {
                        cls: 'idea-stat-lbl'
                    }, lbl), el('span', {
                        cls: 'idea-stat-val val-num ' + (raw * goodDir > 0 ? 'is-pos' : 'is-neg')
                    }, fmt));
                }));
            }
            if (!unlocked.length) {
                ideaPolicyList.replaceChildren(el('p', {
                    css: 'grid-column:1/-1;margin:0.2rem 0;font-size:12px;color:var(--text-muted);'
                }, '跨系选择至少 2 组理念（如 创新+质量、行政+影响、经济+进攻、基础设施+数量）即可在此解锁对应政策！'));
            } else {
                const catName = {
                    adm: '行政',
                    dip: '外交',
                    mil: '军事'
                };
                ideaPolicyList.replaceChildren(...unlocked.map((p) => {
                    const isOn = enabledPolicies.has(p.id);
                    const ga = IDEA_GROUP_BY_ID[p.a],
                        gb = IDEA_GROUP_BY_ID[p.b];
                    return el('button', {
                        type: 'button',
                        cls: 'idea-pol-btn' + (isOn ? ' is-on' : ''),
                        on: {
                            click: () => {
                                if (isOn) enabledPolicies.delete(p.id);
                                else {
                                    if (polCnt[p.cat] >= policyLimit(selectedIdeas,p.cat)) {
                                        showToast(`${catName[p.cat]}政策槽已满（上限 ${policyLimit(selectedIdeas,p.cat)}）`, true);
                                        return;
                                    }
                                    enabledPolicies.add(p.id);
                                }
                                persistIdeaPlanner();
                                renderIdeaPlanner();
                            }
                        }
                    }, el('div', {
                        cls: 'idea-pol-top'
                    }, el('span', {
                        cls: 'idea-pol-name'
                    }, (isOn ? '✓ ' : '') + p.name), el('span', {
                        cls: `idea-pol-tag is-${p.cat}`
                    }, catName[p.cat])), el('div', {
                        cls: 'idea-pol-eff'
                    }, buildRichEffectFrag(p.eff, null)), el('div', {
                        cls: 'idea-pol-pair'
                    }, `${ga?ga.name:p.a} + ${gb?gb.name:p.b}`));
                }));
            }
            const cmds = buildIdeaCommands();
            ideaWithTechChk.disabled = ideaUseGlobalTag;
            ideaWithTechChk.checked = ideaWithTech && !ideaUseGlobalTag;
            ideaCmdPreview.textContent = cmds.length ? cmds.map((c) => c.cmd).join('\n') : '# 请在左侧勾选理念组以生成 add_idea_group 控制台指令';
            if (selectedIdeas.length > 0) {
                const reqAdm = IDEA_SLOT_TECHS[selectedIdeas.length - 1];
                const counts = {adm:0,dip:0,mil:0};
                const bad = selectedIdeas.findIndex((id,index)=>{
                    const cat=IDEA_GROUP_BY_ID[id].cat;
                    const invalid=counts[cat]*2>index;
                    counts[cat]++;
                    return invalid;
                });
                const special = selectedIdeas.filter(id=>['aristocracy_ideas','plutocracy_ideas','theocracy_gov_ideas','indigenous_ideas','horde_gov_ideas'].includes(id));
                const notes = [`已选 ${selectedIdeas.length} 组 · 需行政科技 ${reqAdm} 级`];
                if (ideaRule50 && bad>=0) notes.push(`第 ${bad+1} 槽违反 50% 规则，请调整顺序`);
                if(special.length>1) notes.push('多组选项受政体限制，可能需要中途更换改革');
                if(selectedIdeas.includes('indigenous_ideas') && selectedIdeas.some(id=>id==='naval_ideas'||id==='maritime_ideas')) notes.push('原住民政体不能直接选海军或海运理念');
                if(ideaUseGlobalTag) notes.push(cmds.length?'指定国家时不生成仅影响当前国的 tech 指令':'请先开启全局联动并设置国家代码');
                ideaTechHint.textContent = notes.join(' · ');
                if(!cmds.length) ideaCmdPreview.textContent='# 等待有效的全局国家代码';
            } else {
                ideaTechHint.textContent = '行政 5 / 7 / 10 / 14 / 18 / 22 / 26 / 29 级依次解锁 8 槽';
            }
        }
        if (openIdeaPlannerBtn) openIdeaPlannerBtn.addEventListener('click', () => {
            renderIdeaPlanner();
            openModal('ideaPlannerOverlay', openIdeaPlannerBtn);
        });
        if (ideaRule50Chk) ideaRule50Chk.addEventListener('change', () => {
            ideaRule50 = ideaRule50Chk.checked;
            persistIdeaPlanner();
            renderIdeaPlanner();
        });
        if (ideaWithTechChk) ideaWithTechChk.addEventListener('change', () => {
            ideaWithTech = ideaWithTechChk.checked;
            persistIdeaPlanner();
            renderIdeaPlanner();
        });
        if (ideaUseGlobalTagChk) ideaUseGlobalTagChk.addEventListener('change', () => {
            ideaUseGlobalTag = ideaUseGlobalTagChk.checked;
            persistIdeaPlanner();
            renderIdeaPlanner();
        });
        $('ideaClearBtn').addEventListener('click', () => {
            selectedIdeas = [];
            enabledPolicies.clear();
            persistIdeaPlanner();
            renderIdeaPlanner();
            showToast('已清空所选理念组');
        });
        $('ideaAutoPolicyBtn').addEventListener('click', () => autoSelectTopPolicies(false));
        $('ideaCopyAllBtn').addEventListener('click', async () => {
            const cmds = buildIdeaCommands();
            if (!cmds.length) {
                showToast(selectedIdeas.length?'请先启用全局联动并设置国家代码':'请先选择至少 1 个理念组', true);
                return;
            }
            try {
                await copyText(cmds.map((c) => c.cmd).join('\n'));
                showToast(`已复制 ${cmds.length} 条理念指令`);
            } catch (_) {
                showToast('复制失败', true);
            }
        });
        $('ideaSendQueueBtn').addEventListener('click', () => {
            const cmds = buildIdeaCommands();
            if (!cmds.length) {
                showToast(selectedIdeas.length?'请先启用全局联动并设置国家代码':'请先选择至少 1 个理念组', true);
                return;
            }
            if (!acceptBatch(cmds.length)) return;
            execQueue = cmds.slice(0, MAX_COMBO_STEPS).map((c) => ({
                cmd: c.cmd,
                name: '理念搭配',
                note: c.note,
                done: false
            }));
            execQueueCursor = 0;
            closeAllModals();
            renderExecQueue();
            queueDock.classList.add('is-expanded');
            showToast(`已将 ${execQueue.length} 条理念指令导入底部临时队列`);
        });
        $('ideaSaveComboBtn').addEventListener('click', () => {
            const cmds = buildIdeaCommands();
            if (!cmds.length) {
                showToast(selectedIdeas.length?'请先启用全局联动并设置国家代码':'请先选择至少 1 个理念组', true);
                return;
            }
            const seed = {
                name: `理念搭配 (${selectedIdeas.map((id)=>IDEA_GROUP_BY_ID[id]?.name||'').slice(0,3).join('+')})`.slice(0, 28),
                desc: `${selectedIdeas.length} 组理念自动生成方案`,
                requireTag: false,
                steps: cmds
            };
            closeAllModals();
            openComboEditorMode(true, seed, false);
            openModal('comboModalOverlay', openComboModalBtn);
        });
        const MONUMENTS_DB = __D.MONUMENTS_DB || [];
        const PROVINCE_PACKS_DB = __D.PROVINCE_PACKS_DB || [];
        MONUMENTS_DB.forEach((m) => {
            if (m.id && m.prov && !PROV_NAME_MAP[m.id]) PROV_NAME_MAP[m.id] = m.prov;
        });
        const MON_CAT_DEFS = [
            ['all', `全部 (${MONUMENTS_DB.length})`],
            ['t0', 'T0 推荐'],
            ['free', '无额外条件 (50)'],
            ['restricted', '有专属条件 (88)'],
            ['move', '可迁往首都'],
            ['exp', '扩张/行政'],
            ['mil', '军事战力'],
            ['eco', '经济/种地/贸易'],
            ['rel', '宗教传教'],
            ['dip', '外交/附庸/神罗'],
            ['canal', '大运河/运河']
        ];
        const MON_REG_DEFS = [
            ['all', '全部大洲'],
            ['eu', '欧洲'],
            ['mena', '中东/中亚'],
            ['ind', '印度'],
            ['ea', '东亚'],
            ['sea', '东南亚/大洋洲'],
            ['af', '非洲'],
            ['am', '美洲']
        ];
        const MON_REG_LABELS = {
            eu: '欧洲',
            mena: '中东/中亚',
            ind: '印度',
            ea: '东亚',
            sea: '南洋/大洋',
            af: '非洲',
            am: '美洲'
        };
        const PACK_CAT_DEFS = [
            ['all', `全部省包 (${PROVINCE_PACKS_DB.length})`],
            ['奇观专题', '奇观专题'],
            ['成立国', '成立国'],
            ['宗教圣地', '宗教圣地'],
            ['金矿经济', '金矿经济'],
            ['运河商港', '运河商港']
        ];
        const openMonHubBtn = $('openMonHubBtn'),
            monHubOverlay = $('monHubOverlay');
        const monTabBar = $('monTabBar'),
            monActionBar = $('monActionBar'),
            monCatBar = $('monCatBar'),
            monRegBar = $('monRegBar');
        const monSearchInput = $('monSearchInput'),
            monGrid = $('monGrid'),
            monFootStats = $('monFootStats');
        const monUseGlobalTagChk = $('monUseGlobalTagChk'),
            monBatchPipBtn = $('monBatchPipBtn');
        const monCopyFilteredBtn = $('monCopyFilteredBtn'),
            monQueueFilteredBtn = $('monQueueFilteredBtn');
        let monTab = 'monuments',
            monAction = 'own_core',
            monCat = 'all',
            monReg = 'all',
            packCat = 'all',
            monUseGlobalTag = false;

        function formatMonCmd(provId) {
            const tag = (monUseGlobalTag && globalLinkEnabled && globalTag) ? ` ${globalTag}` : '';
            if (monAction === 'cot3') return `center_of_trade 3 ${provId}`;
            return `${monAction} ${provId}${tag}`;
        }

        function getMonActLabel() {
            if (monAction === 'assimilate') return '同化';
            if (monAction === 'add_permanent_claim') return '加永宣';
            if (monAction === 'cot3') return '设为3级贸易中心';
            return '割地加核';
        }

        function getFilteredMonuments() {
            const q = (monSearchInput ? monSearchInput.value : '').trim().toLowerCase();
            const terms = q ? q.split(/\s+/).filter(Boolean) : [];
            return MONUMENTS_DB.filter((m) => {
                if (monReg !== 'all' && m.reg !== monReg) return false;
                if (monCat === 't0' && m.tier !== 'T0') return false;
                if (monCat === 'free' && !m.free) return false;
                if (monCat === 'restricted' && (m.free || m.isCanal)) return false;
                if (monCat === 'move' && !m.move) return false;
                if (monCat !== 'all' && monCat !== 't0' && monCat !== 'free' && monCat !== 'restricted' && monCat !== 'move' && !m.cats.includes(monCat)) return false;
                if (!terms.length) return true;
                const regLbl = MON_REG_LABELS[m.reg] || '';
                const hay = `${m.name} ${m.prov} ${m.id} ${regLbl} ${m.eff} ${m.req} ${m.alias||''} ${m.move?'可搬迁 搬迁 移动':''} ${m.free?'通用 无限制':''}`.toLowerCase();
                return terms.every((t) => hay.includes(t));
            });
        }

        function getFilteredPacks() {
            const q = (monSearchInput ? monSearchInput.value : '').trim().toLowerCase();
            const terms = q ? q.split(/\s+/).filter(Boolean) : [];
            return PROVINCE_PACKS_DB.filter((pk) => {
                if (packCat !== 'all' && pk.cat !== packCat) return false;
                if (!terms.length) return true;
                const provNames = pk.provs.map((id) => `${id} ${PROV_NAME_MAP[id]||''}`).join(' ');
                const hay = `${pk.name} ${pk.cat} ${pk.desc} ${provNames}`.toLowerCase();
                return terms.every((t) => hay.includes(t));
            });
        }

        function sendListToQueueAndOptPip(items, label, openPip) {
            if (!items.length) {
                showToast('当前列表为空', true);
                return;
            }
            if (!acceptBatch(items.length)) return;
            execQueue = items.slice(0, MAX_COMBO_STEPS).map((x) => ({
                cmd: x.cmd,
                name: x.name,
                note: x.note,
                done: false
            }));
            execQueueCursor = 0;
            closeAllModals();
            renderExecQueue();
            if (openPip) {
                openOrTogglePip({
                    tab: 'flow',
                    mode: 'queue'
                });
                showToast(`已导入 ${execQueue.length} 条「${label}」并弹出置顶浮窗，按 Space 逐条复制！`);
            } else {
                queueDock.classList.add('is-expanded');
                showToast(`已将 ${execQueue.length} 条「${label}」导入底部临时队列`);
            }
        }

        function renderMonHub() {
            if (!monGrid) return;
            monTabBar.querySelectorAll('[data-mon-tab]').forEach((b) => {
                const on = b.dataset.monTab === monTab;
                b.classList.toggle('is-active', on);
                b.setAttribute('aria-selected', String(on));
            });
            monActionBar.querySelectorAll('[data-mon-act]').forEach((b) => {
                b.classList.toggle('is-active', b.dataset.monAct === monAction);
            });
            const isMon = monTab === 'monuments';
            monCatBar.style.display = 'flex';
            if (monRegBar) monRegBar.style.display = isMon ? 'flex' : 'none';
            if (monBatchPipBtn) monBatchPipBtn.style.display = isMon ? '' : 'none';
            if (monCopyFilteredBtn) monCopyFilteredBtn.style.display = isMon ? '' : 'none';
            if (monQueueFilteredBtn) monQueueFilteredBtn.style.display = isMon ? '' : 'none';
            if (isMon) {
                monCatBar.replaceChildren(...MON_CAT_DEFS.map(([k, lbl]) => el('button', {
                    type: 'button',
                    cls: 'calc-pill' + (monCat === k ? ' is-active' : ''),
                    on: {
                        click: () => {
                            monCat = k;
                            renderMonHub();
                        }
                    }
                }, lbl)));
                if (monRegBar) {
                    monRegBar.replaceChildren(...MON_REG_DEFS.map(([k, lbl]) => {
                        const cnt = k === 'all' ? MONUMENTS_DB.length : MONUMENTS_DB.filter((m) => m.reg === k).length;
                        return el('button', {
                            type: 'button',
                            cls: 'calc-pill is-reg' + (monReg === k ? ' is-active' : ''),
                            on: {
                                click: () => {
                                    monReg = k;
                                    renderMonHub();
                                }
                            }
                        }, `${lbl} (${cnt})`);
                    }));
                }
                const list = getFilteredMonuments();
                const actLbl = getMonActLabel();
                monFootStats.textContent = `当前显示 ${list.length} / ${MONUMENTS_DB.length} 项工程（含运河） · 模式：${actLbl} · 快捷键 Alt+M`;
                if (!list.length) {
                    monGrid.replaceChildren(el('p', {
                        css: 'grid-column:1/-1;text-align:center;color:var(--text-muted);padding:2rem 0;font-size:13px;'
                    }, '没有匹配的奇观，请尝试清空搜索词或切换大洲/分类。'));
                    return;
                }
                monGrid.replaceChildren(...list.map((m) => {
                    const cmd = formatMonCmd(m.id);
                    const note = `${actLbl} ${m.prov}（${m.name}奇观）`;
                    const tierTxt = m.tier === 'T0' ? 'T0 推荐' : (m.tier === 'T1' ? '满级推荐' : '区域风味');
                    const titleNodes = [el('span', {
                        cls: 'mon-tier-badge' + (m.tier === 'T0' ? ' is-t0' : '')
                    }, tierTxt)];
                    if (m.move) titleNodes.push(el('span', {
                        cls: 'mon-move-badge'
                    }, '可搬迁'));
                    titleNodes.push(el('span', null, m.name));
                    return el('article', {
                        cls: 'mon-card' + (m.tier === 'T0' ? ' is-t0' : '')
                    }, el('div', {
                        cls: 'mon-card-top'
                    }, el('div', {
                        cls: 'mon-card-title'
                    }, ...titleNodes), el('span', {
                        cls: 'mon-prov-badge'
                    }, `${MON_REG_LABELS[m.reg]||''} · ${m.prov} ${m.id}`)), el('div', {
                        cls: 'mon-eff'
                    }, buildRichEffectFrag((m.isCanal ? '通航后 · ' : '3级 · ') + m.eff, null)), el('div', {
                        cls: 'mon-req' + (m.free ? ' is-free' : '')
                    }, el('strong', {cls:'mon-req-title'}, m.isCanal ? '开工条件' : (m.free ? '激活条件 · 通用' : '激活与升级条件')),
                        ...m.req.split('\n').map((line,index)=>el('div',{cls:line.startsWith('• ')?'mon-choice':index===0?'mon-base':'mon-rule'},line))), el('div', {
                        cls: 'mon-cmdbar'
                    }, el('code', null, cmd), el('div', {
                        cls: 'mon-cmd-acts'
                    }, el('button', {
                        type: 'button',
                        cls: 'mon-mini-btn',
                        on: {
                            click: async () => {
                                try {
                                    await copyText(cmd);
                                    pushHistory(cmd, note);
                                    showToast(`已复制：${cmd}（${m.name}）`);
                                } catch (_) {
                                    showToast('复制失败', true);
                                }
                            }
                        }
                    }, '复制'), el('button', {
                        type: 'button',
                        cls: 'mon-mini-btn is-q',
                        title: '加入临时队列',
                        on: {
                            click: () => addToExecQueue(cmd, m.name, note)
                        }
                    }, '+队'), el('button', {
                        type: 'button',
                        cls: 'mon-mini-btn is-prov',
                        title: '设为顶部全局省份',
                        on: {
                            click: () => applyGlobalProv(m.id)
                        }
                    }, '设省'))));
                }));
            } else {
                monCatBar.replaceChildren(...PACK_CAT_DEFS.map(([k, lbl]) => {
                    const txt = k === 'all' ? lbl : `${lbl} (${PROVINCE_PACKS_DB.filter((p)=>p.cat===k).length})`;
                    return el('button', {
                        type: 'button',
                        cls: 'calc-pill' + (packCat === k ? ' is-active' : ''),
                        on: {
                            click: () => {
                                packCat = k;
                                renderMonHub();
                            }
                        }
                    }, txt);
                }));
                const packs = getFilteredPacks();
                const actLbl = getMonActLabel();
                monFootStats.textContent = `显示 ${packs.length} / ${PROVINCE_PACKS_DB.length} 套一键省份包 · 模式：${actLbl} · 点单个省份即复制，点整包可直出置顶浮窗`;
                if (!packs.length) {
                    monGrid.replaceChildren(el('p', {
                        css: 'grid-column:1/-1;text-align:center;color:var(--text-muted);padding:2rem 0;font-size:13px;'
                    }, '没有匹配的省份包，请清空搜索词或切换分类。'));
                    return;
                }
                monGrid.replaceChildren(...packs.map((pk) => {
                    const packItems = pk.provs.map((pid) => ({
                        cmd: formatMonCmd(pid),
                        name: `${pk.name}·${PROV_NAME_MAP[pid]||pid}`,
                        note: `${actLbl} ${PROV_NAME_MAP[pid]||pid} (${pid}) · ${pk.name}`
                    }));
                    const isHot = pk.id === 'pk_wc_mon' || pk.id === 'pk_free_mon' || pk.id === 'pk_137_mon';
                    return el('article', {
                        cls: 'mon-card' + (isHot ? ' is-t0' : '')
                    }, el('div', {
                        cls: 'mon-card-top'
                    }, el('div', {
                        cls: 'mon-card-title'
                    }, el('span', {
                        cls: 'mon-tier-badge' + (isHot ? ' is-t0' : '')
                    }, pk.cat), el('span', null, pk.name)), el('span', {
                        cls: 'mon-prov-badge'
                    }, `${pk.provs.length} 省`)), el('div', {
                        cls: 'mon-req',
                        css: 'color:rgba(235,240,248,0.82);'
                    }, pk.desc), el('div', {
                        cls: 'pack-chips'
                    }, ...pk.provs.map((pid) => {
                        const pName = PROV_NAME_MAP[pid] || `省${pid}`;
                        const cmd = formatMonCmd(pid);
                        return el('button', {
                            type: 'button',
                            cls: 'pack-chip',
                            title: `点击复制：${cmd}`,
                            on: {
                                click: async () => {
                                    try {
                                        await copyText(cmd);
                                        pushHistory(cmd, `${actLbl} ${pName} (${pid})`);
                                        showToast(`已复制：${cmd}（${pName}）`);
                                    } catch (_) {
                                        showToast('复制失败', true);
                                    }
                                }
                            }
                        }, el('code', null, pid), el('span', null, pName));
                    })), el('div', {
                        cls: 'pack-acts'
                    }, el('button', {
                        type: 'button',
                        cls: 'tool-btn is-ghost',
                        css: 'padding:0.26rem 0.6rem;font-size:11.5px;',
                        on: {
                            click: async () => {
                                try {
                                    await copyText(packItems.map((x) => x.cmd).join('\n'));
                                    showToast(`已复制「${pk.name}」共 ${packItems.length} 条指令`);
                                } catch (_) {
                                    showToast('复制失败', true);
                                }
                            }
                        }
                    }, '复制清单'), el('button', {
                        type: 'button',
                        cls: 'tool-btn is-amber',
                        css: 'padding:0.26rem 0.65rem;font-size:11.5px;',
                        on: {
                            click: () => sendListToQueueAndOptPip(packItems, pk.name, false)
                        }
                    }, '+ 整包入队列'), el('button', {
                        type: 'button',
                        cls: 'tool-btn is-cyan',
                        css: 'padding:0.26rem 0.65rem;font-size:11.5px;',
                        on: {
                            click: () => sendListToQueueAndOptPip(packItems, pk.name, true)
                        }
                    }, '置顶逐条复制')));
                }));
            }
        }
        if (openMonHubBtn) openMonHubBtn.addEventListener('click', () => {
            renderMonHub();
            openModal('monHubOverlay', openMonHubBtn);
        });
        if (monTabBar) monTabBar.addEventListener('click', (e) => {
            const b = e.target.closest('[data-mon-tab]');
            if (!b) return;
            monTab = b.dataset.monTab;
            renderMonHub();
        });
        if (monActionBar) monActionBar.addEventListener('click', (e) => {
            const b = e.target.closest('[data-mon-act]');
            if (!b) return;
            monAction = b.dataset.monAct;
            renderMonHub();
        });
        if (monUseGlobalTagChk) monUseGlobalTagChk.addEventListener('change', () => {
            monUseGlobalTag = monUseGlobalTagChk.checked;
            renderMonHub();
        });
        let monSearchTimer = 0;
        if (monSearchInput) {
            monSearchInput.addEventListener('input', (e) => {
                clearTimeout(monSearchTimer);
                if (!e.isComposing) monSearchTimer = setTimeout(renderMonHub, 50);
            });
            monSearchInput.addEventListener('compositionend', () => {
                clearTimeout(monSearchTimer);
                renderMonHub();
            });
        }
        if (monCopyFilteredBtn) monCopyFilteredBtn.addEventListener('click', async () => {
            const list = [...new Map(getFilteredMonuments().map(x=>[x.id,x])).values()];
            if (!list.length) {
                showToast('当前没有可复制的奇观', true);
                return;
            }
            try {
                await copyText(list.map((m) => formatMonCmd(m.id)).join('\n'));
                showToast(`已复制 ${list.length} 条奇观指令`);
            } catch (_) {
                showToast('复制失败', true);
            }
        });
        if (monQueueFilteredBtn) monQueueFilteredBtn.addEventListener('click', () => {
            const list = [...new Map(getFilteredMonuments().map(x=>[x.id,x])).values()],
                actLbl = getMonActLabel();
            sendListToQueueAndOptPip(list.map((m) => ({
                cmd: formatMonCmd(m.id),
                name: m.name,
                note: `${actLbl} ${m.prov}（${m.name}）`
            })), '筛选奇观', false);
        });
        if (monBatchPipBtn) monBatchPipBtn.addEventListener('click', () => {
            const list = [...new Map(getFilteredMonuments().map(x=>[x.id,x])).values()],
                actLbl = getMonActLabel();
            sendListToQueueAndOptPip(list.map((m) => ({
                cmd: formatMonCmd(m.id),
                name: m.name,
                note: `${actLbl} ${m.prov}（${m.name}）`
            })), '筛选奇观', true);
        });
        try {
            document.querySelectorAll('.event-desc').forEach((nd) => {
                setEffectRichText(nd, nd.textContent, null);
            });
        } catch (_) {}
        rebuildGrid();
        hydrateHistoryNotes();
        renderHistory();
        renderRecentTargets();
        renderContextSmartBar();
        renderToggleGuard();
        renderExecQueue(false);
        const rfrBtn = $('riseFlagRouteBtn');
        if (rfrBtn) rfrBtn.addEventListener('click', cycleFlagRouteMode);
        updateFlagRouteUi();
        updateEventRunnerPreview();
        checkPhosphorFontFallback();
        (() => {
            let tLastX = 0,
                tLastY = 0,
                bound = false;

            function getTopLayer() {
                const ovs = Array.from(document.querySelectorAll('.overlay.is-open'));
                if (ovs.length) {
                    ovs.sort((a, b) => (parseInt(getComputedStyle(b).zIndex) || 0) - (parseInt(getComputedStyle(a).zIndex) || 0));
                    return ovs[0];
                }
                return (appSidebar && appSidebar.classList.contains('is-mobile-open')) ? appSidebar : null;
            }

            function canScrollInDir(startEl, boundary, axis, delta) {
                let node = startEl;
                while (node && node !== document.body && node !== document.documentElement) {
                    if (node.nodeType === 1) {
                        const cs = window.getComputedStyle(node);
                        if (axis === 'y') {
                            const oy = cs.overflowY;
                            if ((oy === 'auto' || oy === 'scroll' || oy === 'overlay') && node.scrollHeight > node.clientHeight + 1) {
                                if ((delta > 0 && node.scrollTop > 0) || (delta < 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1)) return true;
                            }
                        } else {
                            const ox = cs.overflowX;
                            if ((ox === 'auto' || ox === 'scroll' || ox === 'overlay') && node.scrollWidth > node.clientWidth + 1) {
                                if ((delta > 0 && node.scrollLeft > 0) || (delta < 0 && node.scrollLeft + node.clientWidth < node.scrollWidth - 1)) return true;
                            }
                        }
                    }
                    if (node === boundary) break;
                    node = node.parentElement;
                }
                return false;
            }
            const onTs = (e) => {
                if (e.touches.length !== 1) return;
                tLastX = e.touches[0].clientX;
                tLastY = e.touches[0].clientY;
            };
            const onTm = (e) => {
                if (e.touches.length !== 1) return;
                const tgt = e.target;
                if (tgt && tgt.tagName === 'INPUT' && tgt.type === 'range') return;
                const layer = getTopLayer();
                if (!layer) return;
                const curX = e.touches[0].clientX,
                    curY = e.touches[0].clientY;
                const dx = curX - tLastX,
                    dy = curY - tLastY;
                tLastX = curX;
                tLastY = curY;
                if (!tgt || !layer.contains(tgt)) {
                    e.preventDefault();
                    return;
                }
                if (Math.abs(dx) > Math.abs(dy)) {
                    if (layer === appSidebar && Math.abs(dx) > Math.abs(dy) * 1.5) return;
                    if (!canScrollInDir(tgt, layer, 'x', dx)) e.preventDefault();
                    return;
                }
                if (dy !== 0 && !canScrollInDir(tgt, layer, 'y', dy)) e.preventDefault();
            };
            const onWh = (e) => {
                if (e.ctrlKey) return;
                const layer = getTopLayer();
                if (!layer) return;
                if (!e.target || !layer.contains(e.target)) {
                    e.preventDefault();
                    return;
                }
                if (Math.abs(e.deltaY) >= Math.abs(e.deltaX) && e.deltaY !== 0) {
                    if (!canScrollInDir(e.target, layer, 'y', -e.deltaY)) e.preventDefault();
                }
            };
            setScrollBlockActive = (active) => {
                if (active && !bound) {
                    bound = true;
                    document.addEventListener('touchstart', onTs, {
                        passive: true
                    });
                    document.addEventListener('touchmove', onTm, {
                        passive: false
                    });
                    document.addEventListener('wheel', onWh, {
                        passive: false
                    });
                } else if (!active && bound) {
                    bound = false;
                    document.removeEventListener('touchstart', onTs);
                    document.removeEventListener('touchmove', onTm);
                    document.removeEventListener('wheel', onWh);
                }
            };
            if (pageScrollLocked) setScrollBlockActive(true);
        })();
        (() => {
            const version = document.querySelector('meta[name="app-version"]').content.trim();
            const manual = $('checkUpdateBtn'),
                apply = $('updateApplyBtn'),
                dialog = $('updateModalOverlay');
            $('appVersionLabel').textContent = 'v' + version;
            $('updateCurVer').textContent = 'v' + version;
            const remote = /^https?:$/.test(location.protocol);
            if (remote) {
                try {
                    const url = new URL(location.href);
                    if (url.searchParams.has('_v') && url.searchParams.has('_t')) {
                        url.searchParams.delete('_v');
                        url.searchParams.delete('_t');
                        history.replaceState(history.state, '', url.href);
                    }
                } catch (_) {}
            }

            function components(v) {
                const match = /^v?(\d{1,6}(?:\.\d{1,6}){0,3})$/i.exec(v);
                if (!match) throw new Error('version');
                return match[1].split('.').map(Number);
            }

            function newer(v) {
                const a = components(v),
                    b = components(version);
                for (let i = 0; i < Math.max(a.length, b.length); ++i) {
                    const d = (a[i] || 0) - (b[i] || 0);
                    if (d) return d > 0;
                }
                return false;
            }
            const limit = 16384;

            function metaVersion(text) {
                const prefix = text.split(/<body\b|<\/head\b/i, 1)[0].replace(/<!--[\s\S]*?(?:-->|$)/g, '').replace(/<(script|style|title)\b[\s\S]*?(?:<\/\1\s*>|$)/ig, '');
                for (const match of prefix.matchAll(/<meta\s+([^<>]+)>/ig)) {
                    const attrs = Object.create(null);
                    for (const a of match[1].matchAll(/(?:^|\s)([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+))/g)) {
                        attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4];
                    }
                    if (attrs.name?.toLowerCase() === 'app-version') return (attrs.content || '').trim();
                }
                return '';
            }
            async function readVersion(res) {
                if (!res.ok || !/^text\/html\b/i.test(res.headers.get('content-type') || '')) throw new Error('response');
                if (!res.body?.getReader) {
                    const size = Number(res.headers.get('content-length'));
                    if (!size || size > 4 * 1024 * 1024) throw new Error('size');
                    return metaVersion((await res.text()).slice(0, limit));
                }
                const reader = res.body.getReader(),
                    decoder = new TextDecoder();
                let text = '',
                    remaining = limit;
                try {
                    while (remaining > 0) {
                        const {
                            done,
                            value
                        } = await reader.read();
                        if (done) break;
                        const part = value.subarray(0, remaining);
                        remaining -= part.byteLength;
                        text += decoder.decode(part, {
                            stream: true
                        });
                        const found = metaVersion(text);
                        if (found) return found;
                        if (/<\/head\s*>|<body\b/i.test(text)) break;
                    }
                    throw new Error('metadata');
                } finally {
                    reader.cancel().catch(() => {});
                }
            }
            let checking = false,
                requested = false,
                pending = '',
                later = '',
                scheduled = 0;
            const busy = () => document.hidden || !!document.querySelector('.overlay.is-open,.app-sidebar.is-mobile-open,.history-panel.is-open,.queue-inline-input') || document.activeElement?.matches('input,textarea,select,[contenteditable="true"]');

            function present(v, user) {
                if (!user && busy()) {
                    later = v;
                    return;
                }
                later = '';
                pending = v;
                $('updateNewVer').textContent = 'v' + v;
                openModal(dialog.id, user ? manual : null);
            }

            function tryLater() {
                if (!later) return;
                clearTimeout(scheduled);
                scheduled = setTimeout(() => {
                    if (later && !busy()) present(later, false);
                }, 350);
            }
            document.addEventListener('visibilitychange', tryLater);
            document.addEventListener('focusout', tryLater);
            document.addEventListener('click', tryLater);
            document.addEventListener('keyup', tryLater);
            async function check(user = false) {
                if (!remote) {
                    if (user) showToast('当前为本地文件 (v' + version + ')，部署到网站后可联网检查更新');
                    return;
                }
                if (navigator.onLine === false) {
                    if (user) showToast('当前处于离线状态，无法检查更新', true);
                    return;
                }
                if (user) {
                    requested = true;
                    manual.disabled = true;
                    manual.textContent = '检测中…';
                }
                if (checking) return;
                checking = true;
                later = '';
                const ctrl = new AbortController();
                const timer = setTimeout(() => ctrl.abort(), 6500);
                try {
                    const url = new URL(location.href);
                    url.hash = '';
                    url.searchParams.set('_vcheck', String(Date.now()));
                    const res = await fetch(url.href, {
                        cache: 'no-store',
                        mode: 'same-origin',
                        credentials: 'same-origin',
                        redirect: 'error',
                        signal: ctrl.signal
                    });
                    const candidate = (await readVersion(res)).replace(/^v/i, '');
                    if (newer(candidate)) {
                        const direct = requested && !document.querySelector('.overlay.is-open');
                        present(candidate, direct);
                        if (requested && !direct) showToast('发现新版本，关闭当前窗口后可查看');
                    } else if (requested) showToast('当前已是最新版本 (v' + version + ')');
                } catch (_) {
                    if (requested) showToast('检查更新失败，请检查网络或网站版本信息', true);
                } finally {
                    ctrl.abort();
                    clearTimeout(timer);
                    requested = checking = false;
                    manual.disabled = false;
                    manual.textContent = '检查更新';
                }
            }
            apply.addEventListener('click', () => {
                if (!pending || !remote || !dialog.classList.contains('is-open') || !newer(pending)) return;
                if (unsavedKeys.size && !window.confirm('部分更改还没有保存，继续刷新会丢失这些更改。仍要更新吗？')) return;
                if ((armySaveTimer && !flushArmyPref()) || (navySaveTimer && !flushNavyPref())) return;
                const url = new URL(location.href);
                url.searchParams.set('_v', pending);
                url.searchParams.set('_t', String(Date.now()));
                location.replace(url.href);
            });
            let autoTimer = remote ? setTimeout(() => check(), 1800) : 0;
            manual.addEventListener('click', () => {
                clearTimeout(autoTimer);
                check(true);
            });
        })();
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, {
            once: true
        });
    } else {
        init();
    }
})();