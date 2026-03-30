export interface TrailPoint {
    id: string
    name: string
    lat: number
    lng: number
    heat: number // 热度 1-100
    region: string
    difficulty: '入门' | '初级' | '中级' | '高级' | '专家'
}

export interface TrailRoute {
    id: string
    name: string
    description: string
    distance: number // 公里
    duration: number // 小时
    elevation: number // 海拔米
    difficulty: '入门' | '初级' | '中级' | '高级' | '专家'
    bestSeason: string
    region: string
    heat: number
    points: { lat: number; lng: number }[]
    equipments: string[]
    tips: string[]
}

// 热门徒步点位
export const trailPoints: TrailPoint[] = [
    { id: 'p1', name: '北京香山', lat: 39.9925, lng: 116.1889, heat: 98, region: '北京', difficulty: '入门' },
    { id: 'p2', name: '北京灵山', lat: 40.0317, lng: 115.5033, heat: 92, region: '北京', difficulty: '中级' },
    { id: 'p3', name: '北京海坨山', lat: 40.5833, lng: 115.8500, heat: 88, region: '北京', difficulty: '高级' },
    { id: 'p4', name: '北京百花山', lat: 39.8500, lng: 115.5000, heat: 85, region: '北京', difficulty: '中级' },
    { id: 'p5', name: '北京箭扣长城', lat: 40.4500, lng: 116.5500, heat: 82, region: '北京', difficulty: '高级' },
    { id: 'p6', name: '杭州西湖群山', lat: 30.2500, lng: 120.1000, heat: 95, region: '杭州', difficulty: '入门' },
    { id: 'p7', name: '杭州天目山', lat: 30.3000, lng: 119.4000, heat: 78, region: '杭州', difficulty: '中级' },
    { id: 'p8', name: '成都青城山', lat: 30.9000, lng: 103.5000, heat: 90, region: '成都', difficulty: '初级' },
    { id: 'p9', name: '成都四姑娘山', lat: 31.1000, lng: 102.9000, heat: 86, region: '成都', difficulty: '专家' },
    { id: 'p10', name: '成都贡嘎山', lat: 29.6000, lng: 101.8000, heat: 75, region: '成都', difficulty: '专家' },
    { id: 'p11', name: '云南梅里雪山', lat: 28.4000, lng: 98.8000, heat: 93, region: '云南', difficulty: '高级' },
    { id: 'p12', name: '云南虎跳峡', lat: 27.3000, lng: 100.1000, heat: 89, region: '云南', difficulty: '中级' },
    { id: 'p13', name: '云南雨崩', lat: 28.4500, lng: 98.7500, heat: 84, region: '云南', difficulty: '高级' },
    { id: 'p14', name: '西藏珠峰大本营', lat: 28.2000, lng: 86.8500, heat: 91, region: '西藏', difficulty: '专家' },
    { id: 'p15', name: '西藏冈仁波齐', lat: 31.0000, lng: 81.3000, heat: 87, region: '西藏', difficulty: '专家' },
    { id: 'p16', name: '四川稻城亚丁', lat: 28.3000, lng: 100.3000, heat: 94, region: '四川', difficulty: '高级' },
    { id: 'p17', name: '四川九寨沟', lat: 33.0000, lng: 103.9000, heat: 96, region: '四川', difficulty: '初级' },
    { id: 'p18', name: '新疆喀纳斯', lat: 48.8000, lng: 86.9000, heat: 97, region: '新疆', difficulty: '中级' },
    { id: 'p19', name: '新疆天山', lat: 43.8000, lng: 86.5000, heat: 80, region: '新疆', difficulty: '高级' },
    { id: 'p20', name: '安徽黄山', lat: 30.1500, lng: 118.2000, heat: 99, region: '安徽', difficulty: '中级' },
    { id: 'p21', name: '陕西华山', lat: 34.5000, lng: 110.1000, heat: 95, region: '陕西', difficulty: '高级' },
    { id: 'p22', name: '江西武功山', lat: 27.5000, lng: 114.2000, heat: 88, region: '江西', difficulty: '中级' },
    { id: 'p23', name: '福建武夷山', lat: 27.7000, lng: 117.7000, heat: 82, region: '福建', difficulty: '初级' },
    { id: 'p24', name: '浙江雁荡山', lat: 28.3500, lng: 121.0000, heat: 76, region: '浙江', difficulty: '初级' },
    { id: 'p25', name: '广东丹霞山', lat: 24.9000, lng: 113.7000, heat: 79, region: '广东', difficulty: '初级' },
]

// 热门徒步线路
export const trailRoutes: TrailRoute[] = [
    {
        id: 'r1',
        name: '北京香山红叶徒步线',
        description: '香山是北京最著名的登山徒步胜地，秋季红叶美景令人流连忘返。线路成熟，适合入门级徒步爱好者。',
        distance: 8,
        duration: 4,
        elevation: 557,
        difficulty: '入门',
        bestSeason: '9月-11月',
        region: '北京',
        heat: 98,
        points: [
            { lat: 39.9920, lng: 116.1850 },
            { lat: 39.9900, lng: 116.1870 },
            { lat: 39.9925, lng: 116.1889 },
            { lat: 39.9950, lng: 116.1910 },
            { lat: 39.9920, lng: 116.1850 },
        ],
        equipments: ['舒适徒步鞋', '双肩背包', '登山杖', '防晒帽', '充足饮水', '简易医药包'],
        tips: ['周末人流量大，建议工作日前往', '秋季红叶季需提前预约', '穿防滑运动鞋', '带好垃圾袋，保护环境'],
    },
    {
        id: 'r2',
        name: '北京灵山穿越线',
        description: '北京最高峰灵山，海拔2303米，是北京及周边地区户外爱好者的圣地，可体验高山草甸风光。',
        distance: 15,
        duration: 7,
        elevation: 2303,
        difficulty: '中级',
        bestSeason: '5月-10月',
        region: '北京',
        heat: 92,
        points: [
            { lat: 40.0200, lng: 115.4800 },
            { lat: 40.0250, lng: 115.4900 },
            { lat: 40.0317, lng: 115.5033 },
            { lat: 40.0350, lng: 115.5100 },
            { lat: 40.0400, lng: 115.5200 },
        ],
        equipments: ['登山鞋', '冲锋衣裤', '登山杖', '头灯', '保温毯', '高热量食物', '2L以上饮水', '急救包'],
        tips: ['山顶气温低，需准备保暖衣物', '天气多变，注意防晒防雨', '量力而行，注意高原反应', '结伴而行，不要单独行动'],
    },
    {
        id: 'r3',
        name: '杭州西湖群山环线',
        description: '环绕西湖的群山步道，途经宝石山、北高峰、南高峰等，可俯瞰西湖全景，适合周末休闲徒步。',
        distance: 18,
        duration: 6,
        elevation: 314,
        difficulty: '入门',
        bestSeason: '3月-5月, 9月-11月',
        region: '杭州',
        heat: 95,
        points: [
            { lat: 30.2500, lng: 120.1000 },
            { lat: 30.2600, lng: 120.1100 },
            { lat: 30.2550, lng: 120.1300 },
            { lat: 30.2400, lng: 120.1400 },
            { lat: 30.2300, lng: 120.1300 },
            { lat: 30.2500, lng: 120.1000 },
        ],
        equipments: ['运动鞋', '轻便背包', '相机', '饮水', '防晒用品'],
        tips: ['沿途有茶室和便利店', '周末游客较多', '春秋季节景色最佳', '可在灵隐寺停留参观'],
    },
    {
        id: 'r4',
        name: '云南雨崩徒步线',
        description: '梅里雪山脚下的雨崩村，被称为"世外桃源"，是朝圣梅里雪山的经典线路，雪山冰川美景震撼人心。',
        distance: 60,
        duration: 48,
        elevation: 3800,
        difficulty: '高级',
        bestSeason: '10月-次年5月',
        region: '云南',
        heat: 84,
        points: [
            { lat: 28.3800, lng: 98.8500 },
            { lat: 28.4000, lng: 98.8000 },
            { lat: 28.4500, lng: 98.7500 },
            { lat: 28.4200, lng: 98.7200 },
            { lat: 28.3800, lng: 98.8500 },
        ],
        equipments: ['高帮登山鞋', '冲锋衣裤', '羽绒服', '睡袋', '登山杖', '头灯', '高原药物', '防晒霜', '墨镜', '保温水壶'],
        tips: ['需办理进山手续', '海拔较高，注意高原反应', '住宿条件有限', '尊重当地藏族风俗'],
    },
    {
        id: 'r5',
        name: '新疆喀纳斯环线',
        description: '中国最美湖泊喀纳斯，途经白哈巴、禾木等原始村落，可欣赏雪山、湖泊、草原、森林组成的绝美画卷。',
        distance: 80,
        duration: 72,
        elevation: 2500,
        difficulty: '中级',
        bestSeason: '6月-9月',
        region: '新疆',
        heat: 97,
        points: [
            { lat: 48.8000, lng: 86.9000 },
            { lat: 48.8500, lng: 87.0000 },
            { lat: 48.9000, lng: 87.1000 },
            { lat: 48.8500, lng: 87.0500 },
            { lat: 48.8000, lng: 86.9000 },
        ],
        equipments: ['登山鞋', '冲锋衣', '抓绒衣', '速干衣裤', '登山杖', '大背包', '防潮垫', '帐篷', '炉具', '食物'],
        tips: ['需提前办理边防证', '早晚温差大，注意保暖', '紫外线强烈，做好防晒', '住宿需提前预订'],
    },
    {
        id: 'r6',
        name: '安徽黄山登顶线',
        description: '天下第一奇山，奇松怪石云海温泉，登顶可观日出日落，是中国最经典的徒步登山线路之一。',
        distance: 12,
        duration: 8,
        elevation: 1864,
        difficulty: '中级',
        bestSeason: '3月-5月, 9月-11月',
        region: '安徽',
        heat: 99,
        points: [
            { lat: 30.1300, lng: 118.1700 },
            { lat: 30.1400, lng: 118.1800 },
            { lat: 30.1500, lng: 118.2000 },
            { lat: 30.1600, lng: 118.2100 },
            { lat: 30.1500, lng: 118.2300 },
        ],
        equipments: ['防滑登山鞋', '背包', '登山杖', '雨衣', '保温水壶', '高热量零食', '相机'],
        tips: ['山顶住宿需提前预订', '看日出需提前查询天气', '云海季节为冬春', '可乘缆车节省体力'],
    },
    {
        id: 'r7',
        name: '西藏冈仁波齐转山',
        description: '世界公认的神山，藏传佛教、印度教、苯教的圣地，转山一圈可洗清一生罪孽，是朝圣者心中的终极目的地。',
        distance: 52,
        duration: 48,
        elevation: 5630,
        difficulty: '专家',
        bestSeason: '5月-10月',
        region: '西藏',
        heat: 87,
        points: [
            { lat: 31.0000, lng: 81.3000 },
            { lat: 31.0200, lng: 81.3200 },
            { lat: 31.0400, lng: 81.3100 },
            { lat: 31.0300, lng: 81.2900 },
            { lat: 31.0000, lng: 81.3000 },
        ],
        equipments: ['高帮登山靴', '冲锋衣裤', '羽绒服', '抓绒衣', '睡袋(-10°C)', '登山杖', '头灯', '高原药物', '氧气瓶', '防晒霜', '墨镜', '保温水壶'],
        tips: ['需提前适应高原', '办理入藏函和边防证', '尊重当地宗教习俗', '高海拔行走缓慢', '不可独自转山'],
    },
    {
        id: 'r8',
        name: '四川稻城亚丁徒步',
        description: '"蓝色星球上最后一片净土"，三座神山守护的净土，雪山、冰川、峡谷、森林、草甸，美不胜收。',
        distance: 30,
        duration: 36,
        elevation: 4700,
        difficulty: '高级',
        bestSeason: '9月-11月',
        region: '四川',
        heat: 94,
        points: [
            { lat: 28.3000, lng: 100.3000 },
            { lat: 28.3200, lng: 100.3200 },
            { lat: 28.3400, lng: 100.3100 },
            { lat: 28.3300, lng: 100.2900 },
            { lat: 28.3000, lng: 100.3000 },
        ],
        equipments: ['高帮登山鞋', '冲锋衣裤', '羽绒服', '登山杖', '头灯', '高原药物', '防晒霜', '墨镜', '保温水壶', '睡袋'],
        tips: ['建议飞往稻城亚丁机场', '景区内住宿有限需提前预订', '海拔较高注意高反', '天气多变带好防雨装备'],
    },
    {
        id: 'r9',
        name: '江西武功山穿越',
        description: '华东地区最著名的高山草甸，10万亩草甸连绵起伏，被誉为"云中草原"，是户外爱好者的天堂。',
        distance: 25,
        duration: 18,
        elevation: 1918,
        difficulty: '中级',
        bestSeason: '5月-10月',
        region: '江西',
        heat: 88,
        points: [
            { lat: 27.4800, lng: 114.1500 },
            { lat: 27.5000, lng: 114.1800 },
            { lat: 27.5200, lng: 114.2000 },
            { lat: 27.5000, lng: 114.2200 },
            { lat: 27.4800, lng: 114.1500 },
        ],
        equipments: ['登山鞋', '冲锋衣', '速干衣', '登山杖', '头灯', '帐篷', '睡袋', '防潮垫', '炉具', '食物'],
        tips: ['山顶可露营看星空日出', '夏季注意防蛇虫', '雨后草甸湿滑', '可坐缆车上下节省体力'],
    },
    {
        id: 'r10',
        name: '陕西华山登山线',
        description: '西岳华山，以险著称，五峰环峙，长空栈道、鹞子翻身等险道令人心跳加速，是勇者的挑战。',
        distance: 15,
        duration: 10,
        elevation: 2154,
        difficulty: '高级',
        bestSeason: '4月-10月',
        region: '陕西',
        heat: 95,
        points: [
            { lat: 34.4800, lng: 110.0500 },
            { lat: 34.5000, lng: 110.0800 },
            { lat: 34.5200, lng: 110.1000 },
            { lat: 34.5000, lng: 110.1200 },
            { lat: 34.4800, lng: 110.0500 },
        ],
        equipments: ['防滑登山鞋', '手套', '冲锋衣', '登山杖', '头灯', '高热量食物', '2L以上饮水', '急救包'],
        tips: ['恐高者慎行', '旺季需提前预约', '夜爬看日出很热门', '险道需租赁安全装备', '西峰索道下山推荐'],
    },
]

// 获取热门点位（热度前10）
export function getTopTrailPoints(limit: number = 10): TrailPoint[] {
    return [...trailPoints]
        .sort((a, b) => b.heat - a.heat)
        .slice(0, limit)
}

// 根据范围获取点位
export function getTrailPointsByBounds(bounds: { north: number; south: number; east: number; west: number }): TrailPoint[] {
    return trailPoints.filter(p => 
        p.lat >= bounds.south && 
        p.lat <= bounds.north && 
        p.lng >= bounds.west && 
        p.lng <= bounds.east
    )
}

// 根据范围获取线路
export function getTrailRoutesByBounds(bounds: { north: number; south: number; east: number; west: number }): TrailRoute[] {
    return trailRoutes.filter(route => 
        route.points.some(p => 
            p.lat >= bounds.south && 
            p.lat <= bounds.north && 
            p.lng >= bounds.west && 
            p.lng <= bounds.east
        )
    )
}