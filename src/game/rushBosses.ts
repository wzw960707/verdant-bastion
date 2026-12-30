import type { BossSkill } from './bosses'
import { bossId } from './content'

// Five expeditions through the six worlds. These are unused bestiary variants,
// so sightings and kills stay stable without changing any campaign stronghold.
export const rushSpecies = {
  hive: bossId(0, 4), forge: bossId(2, 4), penguin: bossId(1, 3),
  kite: bossId(4, 2), drill: bossId(8, 0), portal: bossId(5, 4),
  orchid: bossId(7, 1), phoenix: bossId(11, 2), beacon: bossId(6, 1),
  drummer: bossId(9, 0), chess: bossId(3, 0), bat: bossId(5, 1),
  stag: bossId(1, 0), tortoise: bossId(6, 2), jelly: bossId(2, 1),
  compass: bossId(10, 1), spider: bossId(4, 0), mimic: bossId(11, 0),
  totem: bossId(6, 0), bull: bossId(0, 2), narwhal: bossId(9, 3),
  eel: bossId(7, 4), train: bossId(8, 3), oracle: bossId(10, 3),
  snail: bossId(0, 3), lantern: bossId(7, 2), pirate: bossId(9, 1),
  harp: bossId(1, 2), pyramid: bossId(3, 2), eclipse: bossId(11, 1),
} as const

// Keep literal part IDs for the renderer and targeting. Locations use the
// same 160px canvas as world bosses. Timings are seconds before rush scaling.
function skill<Id extends string>(
  id: Id, partName: string, x: number, y: number, radius: number, hp: number,
  name: string, hint: string, pattern: BossSkill<string>['pattern'],
  windup: number, recovery: number, damage: number, effect: BossSkill<string>['effect'],
): BossSkill<Id> {
  return { part: { id, name: partName, x, y, radius, hp }, name, hint, pattern, windup, recovery, damage, effect }
}

export const rushBosses = {
  hive: {
    name: '蜜蜡蜂母', color: '#ffc632', hp: 905, speed: .204, atk: 41,
    phases: [
      skill('royalCell', '蜂王巢房', 80, 115, 14, 110, '分巢振翅', '召来两只飞行者，先清蜂群', 'point',
        1.5, 4.2, 0, { kind: 'summon', type: 'flyer', count: 2 }),
      skill('waxComb', '凝蜡翼膜', 38, 52, 12, 100, '凝蜜封翅', '黏住斜邻与中心，减速 4 秒', 'saltire',
        1.4, 3.6, 30, { kind: 'jam', seconds: 4 }),
      skill('beeNeedle', '王浆毒刺', 122, 86, 12, 130, '金针蜂阵', '隔格降下毒针，施毒 3 秒', 'checker',
        2, 3, 37, { kind: 'poison', seconds: 3 }),
    ],
  },
  forge: {
    name: '铸日铁砧', color: '#ff9b36', hp: 1110, speed: .151, atk: 53,
    phases: [
      skill('bellows', '鼓火风箱', 36, 100, 14, 120, '回炉锻甲', '锤击整列并铸盾，潮击可淬裂', 'column',
        1.7, 4, 38, { kind: 'shield', amount: 120 }),
      skill('crucible', '流金坩埚', 84, 48, 13, 105, '泼金', '向树心倾倒熔金，灼烧 4 秒', 'fan',
        1.5, 3.5, 35, { kind: 'scorch', seconds: 4 }),
      skill('mallet', '铸日锻锤', 122, 75, 14, 145, '千锤落印', '九宫格震裂 5 秒', 'burst',
        2.1, 3.2, 57, { kind: 'rupture', seconds: 5 }),
    ],
  },
  penguin: {
    name: '极光帝企鹅', color: '#85f2ef', hp: 985, speed: .182, atk: 45,
    phases: [
      skill('iceSkate', '冰刀足环', 51, 126, 12, 98, '滑冰冲撞', '沿整行滑行，冻结 1.4 秒', 'lane',
        1.6, 4, 31, { kind: 'frozen', seconds: 1.4 }),
      skill('bowTie', '极光领结', 80, 78, 12, 103, '浮冰列队', '召来两名重装者', 'point',
        1.8, 4.1, 0, { kind: 'summon', type: 'heavy', count: 2 }),
      skill('iceCrown', '浮冰皇冠', 83, 29, 12, 130, '冰川挤压', '两列夹击，延迟行动 1.6 秒', 'rails',
        2, 2.9, 49, { kind: 'delay', seconds: 1.6 }),
    ],
  },
  kite: {
    name: '引雷纸鸢', color: '#ffe672', hp: 860, speed: .231, atk: 42,
    phases: [
      skill('spool', '引雷线轴', 82, 102, 13, 100, '牵丝电网', '串联两列，同列密集时增伤', 'rails',
        1.5, 3.8, 26, { kind: 'strike' }),
      skill('sail', '逐云风帆', 41, 64, 13, 108, '断线乱流', '十字乱流吸走至多 30 灵露', 'cross',
        1.4, 3.3, 33, { kind: 'drain', amount: 30 }),
      skill('streamer', '雷纹飘带', 125, 108, 12, 125, '千里游丝', '交错雷网，延迟行动 1 秒', 'checker',
        2.2, 3, 44, { kind: 'delay', seconds: 1 }),
    ],
  },
  drill: {
    name: '穿山钻鼹', color: '#db9a75', hp: 965, speed: .187, atk: 46,
    phases: [
      skill('auger', '潜地钻头', 80, 98, 15, 116, '遁地', '钻裂斜邻与中心 3 秒，随后潜行', 'saltire',
        1.7, 4.4, 27, { kind: 'rupture', seconds: 3 }),
      skill('goggles', '掘进目镜', 60, 49, 12, 96, '盲区爆破', '震击中心与八个跳马落点', 'knight',
        1.4, 3.5, 50, { kind: 'strike' }),
      skill('shovel', '岩层掘爪', 124, 106, 14, 135, '掀翻地脉', '菱形破土，延迟行动 2 秒', 'diamond',
        2, 3.1, 48, { kind: 'delay', seconds: 2 }),
    ],
  },
  portal: {
    name: '折界魔门', color: '#ac79ff', hp: 995, speed: .16, atk: 48,
    phases: [
      skill('keystone', '折界拱心石', 80, 32, 13, 118, '短距折跃', '横向扰动三格，沿路线传送', 'sweep',
        1.8, 4.6, 28, { kind: 'jam', seconds: 2 }),
      skill('doorKnocker', '噬影门环', 43, 93, 13, 108, '门后之物', '封入异界 4 秒，破环释放', 'point',
        1.6, 3.9, 0, { kind: 'swallow', seconds: 4 }),
      skill('threshold', '断空门槛', 97, 127, 14, 144, '双界裂痕', '双列禁部署 4 秒', 'rails',
        2, 3.2, 49, { kind: 'rupture', seconds: 4 }),
    ],
  },
  orchid: {
    name: '食梦兰姬', color: '#ff90bb', hp: 925, speed: .19, atk: 43,
    phases: [
      skill('lipPetal', '捕梦唇瓣', 79, 87, 14, 104, '梦中筵席', '吞下最后排守卫 4 秒，破瓣释放', 'point',
        1.5, 4.3, 0, { kind: 'swallow', seconds: 4 }),
      skill('nectar', '迷迭蜜腺', 45, 38, 12, 96, '幽香入骨', '九宫格散播梦毒 4 秒', 'burst',
        1.6, 3.4, 32, { kind: 'poison', seconds: 4 }),
      skill('dreamRoot', '织梦气根', 117, 118, 13, 136, '梦醒花落', '沿对角线吸取每人 22 生命', 'diagonal',
        1.9, 3, 48, { kind: 'leech', amount: 22 }),
    ],
  },
  phoenix: {
    name: '烬羽朱雀', color: '#ff4851', hp: 920, speed: .21, atk: 46,
    phases: [
      skill('emberEgg', '涅槃火卵', 80, 121, 14, 116, '浴火飞掠', '双列灼烧 3 秒，击碎火卵阻止涅槃', 'rails',
        1.6, 3.8, 30, { kind: 'scorch', seconds: 3 }),
      skill('crest', '丹霞冠羽', 82, 37, 12, 94, '百鸟朝阳', '三路同时唤来飞行者', 'point',
        1.7, 4.2, 0, { kind: 'summon', type: 'flyer', count: 3 }),
      skill('tailFan', '赤焰尾屏', 38, 91, 13, 130, '烬海重燃', '全场燃烧 2 秒', 'board',
        2.4, 3.2, 36, { kind: 'scorch', seconds: 2 }),
    ],
  },
  beacon: {
    name: '雾海灯塔', color: '#fff0a3', hp: 1060, speed: .154, atk: 44,
    phases: [
      skill('fresnel', '扫雾透镜', 80, 41, 14, 115, '扫雾光束', '扫过整行，驱散护卫身上的控制', 'lane',
        1.5, 4, 30, { kind: 'delay', seconds: 1 }),
      skill('signalFlag', '雾港信旗', 124, 49, 12, 94, '归航信号', '引来两名工程者', 'point',
        1.6, 4.2, 0, { kind: 'summon', type: 'engineer', count: 2 }),
      skill('fogHorn', '破雾号角', 46, 111, 13, 138, '长夜雾笛', '对角线行动减速 4 秒', 'diagonal',
        1.9, 3, 50, { kind: 'jam', seconds: 4 }),
    ],
  },
  drummer: {
    name: '战鼓雷猿', color: '#ef824e', hp: 1045, speed: .177, atk: 51,
    phases: [
      skill('warDrum', '奔雷鼓面', 80, 103, 15, 120, '行军鼓点', '震击十字，让护卫向前突进', 'cross',
        1.6, 4.1, 36, { kind: 'strike' }),
      skill('drumstick', '裂空鼓槌', 32, 52, 12, 110, '乱拍', '跳马落点与中心延迟 1.5 秒', 'knight',
        1.4, 3.3, 33, { kind: 'delay', seconds: 1.5 }),
      skill('gong', '赤铜战锣', 127, 69, 13, 139, '擂山', '三行齐震，行动减速 3 秒', 'ranks',
        2.1, 3, 45, { kind: 'jam', seconds: 3 }),
    ],
  },
  chess: {
    name: '黑曜棋王', color: '#aaa4ee', hp: 1005, speed: .18, atk: 48,
    phases: [
      skill('blackPawn', '黑曜禁卒', 39, 119, 13, 109, '黑白易位', '黑白格交替封锁 3 秒', 'checker',
        1.9, 4.1, 24, { kind: 'rupture', seconds: 3 }),
      skill('knightHelm', '跃马盔', 122, 110, 13, 112, '跃马将军', '冻结中心与跳马落点 2 秒', 'knight',
        1.6, 3.5, 38, { kind: 'frozen', seconds: 2 }),
      skill('kingCross', '王棋十字', 80, 30, 12, 135, '车马绝杀', '重击十字贯穿线', 'axes',
        2, 3, 63, { kind: 'strike' }),
    ],
  },
  bat: {
    name: '血月翼爵', color: '#d53c79', hp: 900, speed: .224, atk: 48,
    phases: [
      skill('bloodGoblet', '饮血爵杯', 80, 110, 13, 108, '血宴', '吸取两人生命，重伤者供血更多', 'pair',
        1.4, 3.9, 37, { kind: 'leech', amount: 21 }),
      skill('batWing', '血纹骨翼', 38, 57, 13, 100, '夜翼扑袭', '扇形夺取至多 35 灵露', 'fan',
        1.6, 3.3, 35, { kind: 'drain', amount: 35 }),
      skill('bloodDrop', '月滴坠饰', 111, 74, 12, 132, '猩红之吻', '斜邻与中心中毒 5 秒', 'saltire',
        1.8, 2.8, 52, { kind: 'poison', seconds: 5 }),
    ],
  },
  stag: {
    name: '繁花鹿神', color: '#a6f095', hp: 970, speed: .191, atk: 46,
    phases: [
      skill('antler', '春华鹿角', 38, 40, 13, 105, '春林赐福', '菱形落花，治疗受伤的护卫', 'diamond',
        1.6, 4.2, 27, { kind: 'heal', amount: 45 }),
      skill('garland', '藤铃花环', 80, 106, 13, 115, '荆林夹道', '双列生长毒荆 3 秒', 'rails',
        1.7, 3.4, 34, { kind: 'poison', seconds: 3 }),
      skill('lotusHoof', '莲花蹄印', 114, 129, 12, 130, '万叶归根', '三行汲取生命，每人 11 点', 'ranks',
        2.3, 3.1, 40, { kind: 'leech', amount: 11 }),
    ],
  },
  tortoise: {
    name: '焦土火龟', color: '#fc713c', hp: 1140, speed: .147, atk: 52,
    phases: [
      skill('bombard', '延时火炮', 102, 40, 14, 126, '子母燃弹', '菱形灼烧 2 秒，原地延时爆炸', 'diamond',
        1.7, 4.3, 28, { kind: 'scorch', seconds: 2 }),
      skill('plastron', '玄铁腹板', 81, 119, 14, 137, '铁壁横拦', '沿行震击，架起 135 点盾', 'lane',
        1.6, 3.6, 42, { kind: 'shield', amount: 135 }),
      skill('powder', '赤硝弹箱', 128, 87, 12, 115, '天火散射', '中心与跳马落点着火 4 秒', 'knight',
        2, 3, 50, { kind: 'scorch', seconds: 4 }),
    ],
  },
  jelly: {
    name: '星灯水母', color: '#66ffee', hp: 890, speed: .198, atk: 42,
    phases: [
      skill('nerve', '荧光神经节', 76, 44, 13, 98, '神经放电', '九宫格内两人以上会麻痹', 'burst',
        1.5, 3.7, 29, { kind: 'jam', seconds: 2.5 }),
      skill('filament', '缠星触丝', 41, 109, 12, 105, '牵星毒线', '毒液沿整列扩散 4 秒', 'column',
        1.4, 3.3, 36, { kind: 'poison', seconds: 4 }),
      skill('lightSac', '浮光气囊', 112, 78, 14, 125, '熄灯深渊', '全场吸收至多 50 灵露', 'board',
        2.2, 3, 39, { kind: 'drain', amount: 50 }),
    ],
  },
  compass: {
    name: '逆极罗盘', color: '#ffcf8e', hp: 1000, speed: .196, atk: 45,
    phases: [
      skill('needle', '逆极指针', 97, 48, 12, 105, '逆行航标', '斜向干扰，每阶段首次施法后撤', 'diagonal',
        1.5, 3.9, 30, { kind: 'jam', seconds: 2 }),
      skill('azimuth', '方位刻度', 37, 84, 12, 113, '南北极锁', '冻结两列 1.6 秒', 'rails',
        1.6, 3.4, 36, { kind: 'frozen', seconds: 1.6 }),
      skill('gimbal', '万向轴承', 93, 120, 14, 134, '地转偏移', '冲击菱形，吸走至多 40 灵露', 'diamond',
        1.9, 3, 50, { kind: 'drain', amount: 40 }),
    ],
  },
  spider: {
    name: '锁魂蛛妃', color: '#b95bfc', hp: 975, speed: .195, atk: 47,
    phases: [
      skill('spinneret', '牵魂丝腺', 82, 45, 14, 110, '缚魂蛛网', '十字织网，行动减速 2 秒', 'cross',
        1.5, 3.8, 26, { kind: 'jam', seconds: 2 }),
      skill('venomFang', '蛛毒颚牙', 65, 115, 12, 102, '麻毒绞索', '毒丝沿对角线蔓延 4 秒', 'diagonal',
        1.6, 3.4, 37, { kind: 'poison', seconds: 4 }),
      skill('eggCluster', '蛛卵簇', 122, 82, 13, 135, '破茧蛛潮', '三行唤出变异者', 'point',
        1.9, 3.6, 0, { kind: 'summon', type: 'mutant', count: 3 }),
    ],
  },
  mimic: {
    name: '贪宝魔箱', color: '#ffbc42', hp: 1065, speed: .168, atk: 49,
    phases: [
      skill('padlock', '贪欲锁芯', 80, 61, 13, 118, '过路税', '命中九宫格，偷取至多 40 灵露铸盾', 'burst',
        1.7, 4, 32, { kind: 'drain', amount: 40 }),
      skill('coinStack', '咒金币', 123, 111, 12, 100, '散财诱饵', '召唤两名吸能者', 'point',
        1.5, 4, 0, { kind: 'summon', type: 'siphoner', count: 2 }),
      skill('chestTooth', '宝箱獠牙', 46, 86, 12, 131, '满口吞金', '横扫三格，每命中一人回复 38 生命', 'sweep',
        1.9, 2.8, 57, { kind: 'leech', amount: 38 }),
    ],
  },
  totem: {
    name: '苔石图腾', color: '#a5c584', hp: 1100, speed: .157, atk: 50,
    phases: [
      skill('mossMask', '苔纹祭面', 79, 45, 14, 123, '苔衣再生', '斜邻与中心受击，修复未断部位', 'saltire',
        1.7, 4.1, 35, { kind: 'shield', amount: 75 }),
      skill('stoneWing', '石翼符板', 125, 73, 12, 104, '叠岩咒', '扇形地裂 4 秒', 'fan',
        1.6, 3.5, 38, { kind: 'rupture', seconds: 4 }),
      skill('idolBase', '镇林石座', 79, 126, 14, 147, '山灵咆哮', '重击相邻三行', 'ranks',
        2.2, 3.1, 53, { kind: 'strike' }),
    ],
  },
  bull: {
    name: '爆角蛮牛', color: '#ee5540', hp: 1020, speed: .202, atk: 55,
    phases: [
      skill('hoof', '蓄力铁蹄', 43, 125, 13, 113, '踏火起跑', '扇形冲击，随后加速冲锋', 'fan',
        1.5, 4.2, 40, { kind: 'strike' }),
      skill('horn', '迸火牛角', 118, 43, 13, 110, '顶穿阵地', '击穿两处阵地，封锁部署 4 秒', 'pair',
        1.4, 3.4, 44, { kind: 'rupture', seconds: 4 }),
      skill('noseRing', '熔金鼻环', 80, 93, 12, 130, '炙热鼻息', '整行燃烧 4 秒', 'lane',
        1.8, 2.8, 52, { kind: 'scorch', seconds: 4 }),
    ],
  },
  narwhal: {
    name: '霜矛独角鲸', color: '#80b9ff', hp: 980, speed: .192, atk: 47,
    phases: [
      skill('tusk', '寒潮螺角', 36, 52, 13, 113, '连环碎冰', '十字冻结 2.5 秒，重击带霜目标', 'cross',
        1.5, 3.6, 28, { kind: 'frozen', seconds: 2.5 }),
      skill('frostFlipper', '碎冰胸鳍', 91, 118, 13, 106, '极寒喷流', '相邻三行冻结 2 秒', 'ranks',
        1.8, 3.5, 30, { kind: 'frozen', seconds: 2 }),
      skill('flukes', '裂冰尾叶', 128, 67, 12, 130, '撞碎冰原', '粉碎菱形内阵地', 'diamond',
        1.9, 2.9, 59, { kind: 'strike' }),
    ],
  },
  eel: {
    name: '双生雷鳗', color: '#93de51', hp: 948, speed: .215, atk: 45,
    phases: [
      skill('electrode', '共振电极', 80, 83, 13, 108, '双弧放电', '双列麻痹减速 3 秒，交替元素破防', 'rails',
        1.5, 3.9, 32, { kind: 'jam', seconds: 3 }),
      skill('positiveFin', '阳极鳍', 40, 49, 12, 102, '电容充能', '菱形震荡，重建 110 点盾', 'diamond',
        1.7, 3.5, 36, { kind: 'shield', amount: 110 }),
      skill('negativeFin', '阴极鳍', 119, 105, 12, 122, '电位反转', '隔格触电，每命中一人回复 12 生命', 'checker',
        2.2, 3, 43, { kind: 'leech', amount: 12 }),
    ],
  },
  train: {
    name: '幽轨列车', color: '#8bc1d4', hp: 1125, speed: .169, atk: 54,
    phases: [
      skill('coupler', '幽轨车钩', 65, 122, 13, 120, '末班接驳', '载来一名重装者，沿首领路线下车', 'point',
        1.8, 4.5, 0, { kind: 'summon', type: 'heavy', count: 1 }),
      skill('whistle', '尖啸汽笛', 119, 41, 12, 98, '汽笛惊魂', '扇形内行动延迟 1.6 秒', 'fan',
        1.5, 3.5, 34, { kind: 'delay', seconds: 1.6 }),
      skill('boiler', '幽火锅炉', 62, 75, 15, 145, '脱轨爆燃', '点燃相邻三行 3 秒', 'ranks',
        2.1, 3.1, 46, { kind: 'scorch', seconds: 3 }),
    ],
  },
  oracle: {
    name: '星轨先知', color: '#d2adff', hp: 939, speed: .185, atk: 46,
    phases: [
      skill('astrolabe', '星轨仪', 38, 79, 14, 110, '封星预言', '中心和斜邻延迟行动，阻滞星雨', 'saltire',
        1.6, 3.9, 30, { kind: 'delay', seconds: 1.2 }),
      skill('scroll', '命运卷轴', 119, 95, 13, 115, '改写命途', '十字冲击并回复 80 生命', 'cross',
        1.5, 3.6, 34, { kind: 'heal', amount: 80 }),
      skill('thirdEye', '预知之眼', 80, 43, 12, 131, '星坠禁域', '中心和跳马落点裂地 5 秒', 'knight',
        2, 3, 56, { kind: 'rupture', seconds: 5 }),
    ],
  },
  snail: {
    name: '晶蔓蜗皇', color: '#9edac8', hp: 1080, speed: .145, atk: 48,
    phases: [
      skill('helix', '回环晶壳', 97, 73, 15, 130, '缩壳结晶', '收缩蓄力，震击两处并重建护盾', 'pair',
        2, 3.7, 34, { kind: 'shield', amount: 100 }),
      skill('eyeStalk', '望远眼柄', 35, 61, 12, 94, '晶露折射', '隔格减速 3 秒', 'checker',
        1.8, 3.5, 32, { kind: 'jam', seconds: 3 }),
      skill('slime', '黏晶足腺', 65, 127, 12, 125, '剧毒爬痕', '扇形喷毒 5 秒', 'fan',
        1.9, 2.9, 50, { kind: 'poison', seconds: 5 }),
    ],
  },
  lantern: {
    name: '鬼火提灯', color: '#74f4a4', hp: 926, speed: .199, atk: 45,
    phases: [
      skill('wick', '青焰灯芯', 80, 86, 14, 110, '引魂燎火', '横扫三格引燃 5 秒，点爆旧火', 'sweep',
        1.4, 3.5, 32, { kind: 'scorch', seconds: 5 }),
      skill('runePaper', '镇魂符纸', 117, 67, 12, 103, '拘魂符阵', '中毒 4 秒，覆盖中心与跳马落点', 'knight',
        1.6, 3.3, 35, { kind: 'poison', seconds: 4 }),
      skill('tassel', '游魂流苏', 79, 131, 12, 133, '冥灯索命', '九宫格汲取每人 24 生命', 'burst',
        2, 3.1, 49, { kind: 'leech', amount: 24 }),
    ],
  },
  pirate: {
    name: '断帆海盗', color: '#dda354', hp: 1030, speed: .18, atk: 51,
    phases: [
      skill('hook', '掠宝铁钩', 126, 93, 14, 118, '强取豪夺', '锁定两名高攻守卫，偷取至多 36 灵露', 'pair',
        1.6, 3.9, 37, { kind: 'drain', amount: 36 }),
      skill('skull', '骷髅帽徽', 81, 36, 12, 102, '跳帮号令', '唤来三名突袭者', 'point',
        1.7, 4.2, 0, { kind: 'summon', type: 'raider', count: 3 }),
      skill('broadside', '舷侧炮', 43, 117, 14, 139, '齐射轰鸣', '轰炸九宫格，延迟行动 2 秒', 'burst',
        2, 3, 53, { kind: 'delay', seconds: 2 }),
    ],
  },
  harp: {
    name: '弦音妖琴', color: '#f980db', hp: 950, speed: .192, atk: 44,
    phases: [
      skill('tuningPin', '乱律弦轴', 116, 37, 12, 110, '抢拍', '重击即将行动者，横向延迟 1 秒', 'sweep',
        1.5, 3.8, 32, { kind: 'delay', seconds: 1 }),
      skill('soundHole', '共鸣音孔', 52, 103, 13, 105, '余音绕梁', '斜邻与中心冻结 2 秒', 'saltire',
        1.6, 3.4, 38, { kind: 'frozen', seconds: 2 }),
      skill('strings', '七色琴弦', 82, 75, 13, 133, '七弦断奏', '三行全体行动延迟 1.8 秒', 'ranks',
        2.2, 3, 46, { kind: 'delay', seconds: 1.8 }),
    ],
  },
  pyramid: {
    name: '流沙金字塔', color: '#fada81', hp: 1115, speed: .152, atk: 52,
    phases: [
      skill('sandEye', '流沙之眼', 80, 62, 14, 125, '沙瀑西沉', '双列封锁 4 秒，流沙向树心蔓延', 'rails',
        1.8, 4, 33, { kind: 'rupture', seconds: 4 }),
      skill('scarab', '圣甲虫', 44, 112, 13, 103, '虫群蚀骨', '三行卷入剧毒风沙 3 秒', 'ranks',
        1.8, 3.6, 32, { kind: 'poison', seconds: 3 }),
      skill('sundial', '金砂日晷', 115, 121, 13, 144, '沙海倒流', '双列震荡，回复 135 生命', 'rails',
        2, 3, 55, { kind: 'heal', amount: 135 }),
    ],
  },
  eclipse: {
    name: '终焉星冕', color: '#ef70fa', hp: 1200, speed: .184, atk: 56,
    phases: [
      skill('corona', '三相星冕', 80, 35, 14, 135, '森相星蚀', '隔格轰击，森元素破防', 'checker',
        1.8, 3.8, 39, { kind: 'strike' }),
      skill('redGiant', '坠落赤星', 39, 92, 13, 125, '烬相星变', '三行蚀盾，烬元素破防', 'ranks',
        1.9, 3.5, 42, { kind: 'shield', amount: 165 }),
      skill('darkStar', '寂灭暗星', 101, 122, 14, 155, '雷相终曲', '全场汲命，雷元素破防', 'board',
        2.4, 3.2, 52, { kind: 'leech', amount: 9 }),
    ],
  },
} as const
