export const DEFAULT_SPECIES = 'miaomiao';

export const CHAINS = [
  { id: 'miaomiao', name: '喵喵进化链' },
  { id: 'huohua', name: '火花进化链' },
  { id: 'shuilanlan', name: '水蓝蓝进化链' },
  { id: 'dimu', name: '迪莫进化链' },
  { id: 'maodou', shiny: true, name: '帽兜娃娃进化链' },
];

export const SPECIES = [
  { id: 'miaomiao', name: '喵喵', chain: 'miaomiao', size: 0.71, model: 'miaomiao', manifest: 'pet://app/data/manifest_miaomiao.json' },
  { id: 'miaowu', name: '喵呜', chain: 'miaomiao', size: 0.744, model: 'miaowu', manifest: 'pet://app/data/manifest_miaowu.json' },
  { id: 'molimao', name: '魔力猫', chain: 'miaomiao', size: 0.817, model: 'molimao', manifest: 'pet://app/data/manifest_molimao.json' },
  { id: 'yemian', name: '叶冕魔力猫', tag: '首领形态', chain: 'miaomiao', size: 0.988, model: 'yemian', manifest: 'pet://app/data/manifest_yemian.json' },
  { id: 'wudou', name: '武斗酷猫', tag: '首领形态', chain: 'miaomiao', size: 1.18, model: 'wudou', manifest: 'pet://app/data/manifest_wudou.json' },

  { id: 'huohua', name: '火花', chain: 'huohua', size: 0.643, model: 'huohua', manifest: 'pet://app/data/manifest_huohua.json' },
  { id: 'yanhuo', name: '焰火', chain: 'huohua', size: 0.75, model: 'yanhuo', manifest: 'pet://app/data/manifest_yanhuo.json' },
  { id: 'huoshen', name: '火神', chain: 'huohua', size: 0.916, model: 'huoshen', manifest: 'pet://app/data/manifest_huoshen.json' },
  { id: 'liehuo', name: '烈火战神', tag: '首领形态', chain: 'huohua', size: 1.022, model: 'liehuo', manifest: 'pet://app/data/manifest_liehuo.json' },

  { id: 'shuilanlan', name: '水蓝蓝', chain: 'shuilanlan', size: 0.627, model: 'shuilanlan', manifest: 'pet://app/data/manifest_shuilanlan.json' },
  { id: 'bobola', name: '波波拉', chain: 'shuilanlan', size: 0.745, model: 'bobola', manifest: 'pet://app/data/manifest_bobola.json' },
  { id: 'shuiling', name: '水灵', chain: 'shuilanlan', size: 0.858, model: 'shuiling', manifest: 'pet://app/data/manifest_shuiling.json' },
  { id: 'shengshui', name: '圣水守护', tag: '首领形态', chain: 'shuilanlan', size: 1.056, model: 'shengshui', manifest: 'pet://app/data/manifest_shengshui.json' },

  { id: 'dimo', name: '迪莫', chain: 'dimu', size: 0.622, model: 'dimo', manifest: 'pet://app/data/manifest_dimo.json' },
  { id: 'guangdimo', name: '圣光迪莫', tag: '首领形态', chain: 'dimu', size: 1.097, model: 'guangdimo', manifest: 'pet://app/data/manifest_guangdimo.json' },
  { id: 'caodimo', name: '圣草迪莫', tag: '首领形态', chain: 'dimu', size: 1.142, model: 'caodimo', manifest: 'pet://app/data/manifest_caodimo.json' },
  { id: 'huodimo', name: '圣火迪莫', tag: '首领形态', chain: 'dimu', size: 1.048, model: 'huodimo', manifest: 'pet://app/data/manifest_huodimo.json' },
  { id: 'shuidimo', name: '圣水迪莫', tag: '首领形态', chain: 'dimu', size: 1.116, model: 'shuidimo', manifest: 'pet://app/data/manifest_shuidimo.json' },

  { id: 'daer', shiny: true, name: '大耳帽兜', chain: 'maodou', size: 0.66, model: 'daer', manifest: 'pet://app/data/manifest_daer.json' },
  { id: 'maodou', shiny: true, name: '帽兜娃娃', chain: 'maodou', size: 0.77, model: 'maodou', manifest: 'pet://app/data/manifest_maodou.json' },
  { id: 'xueying', shiny: true, name: '雪影娃娃', chain: 'maodou', size: 0.89, model: 'xueying', manifest: 'pet://app/data/manifest_xueying.json' },
  { id: 'bingling', shiny: true, name: '雪影冰灵', tag: '首领形态', chain: 'maodou', size: 1.0, model: 'bingling', manifest: 'pet://app/data/manifest_bingling.json' },
];

export function speciesInfo(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES.find((s) => s.id === DEFAULT_SPECIES) || SPECIES[0];
}
