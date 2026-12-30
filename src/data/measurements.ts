// 测速与延迟记录。全部由站长提供图片，本站未复测；speed 为工具截图，其余为整理后的汇总图。
// 未采用的截图及原因见 docs/source-audit.md。
export interface LatencyRow { region: string; avg: number | null; min: number | null; max: number | null; ok: number; total: number }
export interface BandwidthRow { region: string; down: number; up: number; latency: number }
export interface SpeedRow { region: string; avgMin: number; avgMax: number; rttMin: number; rttMax: number; ok: number; total: number }

interface Base {
  source: '站长提供';
  image: string; width: number; height: number;
  /** 截图上印有的测试时间；没有则为 null */
  testedAt: string | null;
  /** 仅有资料整理日期的截图 */
  compiledAt: string | null;
  method: string;
  caveats: string[];
}
export type Measurement =
  | (Base & { kind: 'latency'; rows: LatencyRow[] })
  | (Base & { kind: 'bandwidth'; rows: BandwidthRow[] })
  | (Base & { kind: 'speed'; rows: SpeedRow[] });

const L = (region: string, avg: number | null, min: number | null, max: number | null, ok: number, total: number): LatencyRow => ({ region, avg, min, max, ok, total });
const S = (region: string, avgMin: number, avgMax: number, rttMin: number, rttMax: number, ok: number, total: number): SpeedRow => ({ region, avgMin, avgMax, rttMin, rttMax, ok, total });

const snapshot = (slug: string) => ({
  source: '站长提供' as const, image: `/measurements/${slug}.webp`, width: 1920, height: 1140, testedAt: null, compiledAt: '2026-12-27',
  method: '客户端内的节点延迟快照，按地区汇总；超时节点不计入平均值。',
  caveats: ['原图没有标注测试时间、网络运营商、所在城市和设备。', '延迟不能换算为带宽，也不能代表长期稳定性。'],
});
const bot = (slug: string, width: number, height: number, testedAt: string, version: string) => ({
  source: '站长提供' as const, image: `/measurements/${slug}.webp`, width, height, testedAt, compiledAt: null,
  method: `MiaoKo 测速机器人（喵速 ${version}），后端标注为珠海联通 9 Gbps、32 线程。速度单位按原图记为 MB。`,
  caveats: ['原图只显示部分域名，没有品牌名称，归属依据站长提供的文件名。', '测试端是 9 Gbps 机房线路并使用 32 线程，家用宽带不会得到相同数字。', '单次测试，只反映当时的情况。'],
});

export const measurements: Record<string, Measurement> = {
  lingdongyun: {
    kind: 'bandwidth', source: '站长提供', image: '/measurements/lingdongyun.webp', width: 1920, height: 1140, testedAt: null, compiledAt: '2026-12-27',
    method: 'IPCheck.ing 网页测速，五个地区各一份下载与上传记录。',
    caveats: ['原图没有标注测试时间、本地宽带签约速率和设备。五地下载都在 88–93 Mbps，可能已接近本地宽带上限，不能据此比较地区快慢。', '每个地区只有一次记录。', '数据由站长提供，灵动云与本站有推广合作，这不是第三方独立测试。'],
    rows: [
      { region: '香港', down: 87.63, up: 93.56, latency: 143.65 }, { region: '台湾', down: 92.16, up: 93.37, latency: 126.05 },
      { region: '日本', down: 89.96, up: 93.9, latency: 92.7 }, { region: '新加坡', down: 92.88, up: 93.4, latency: 158.5 },
      { region: '美国', down: 87.92, up: 92.87, latency: 205.8 },
    ],
  },
  muguang: { ...snapshot('muguang'), kind: 'latency', rows: [L('香港', 71.4, 70, 73, 20, 20), L('台湾', null, null, null, 0, 10), L('日本', 43.6, 42, 46, 10, 10), L('新加坡', 80, 77, 83, 10, 10), L('美国', 100.5, 98, 103, 10, 10)] },
  flyv: { ...snapshot('flyv'), kind: 'latency', rows: [L('香港', 71.85, 69, 75, 20, 20), L('台湾', 60.6, 59, 64, 10, 10), L('日本', 46.6, 43, 48, 10, 10), L('新加坡', 80, 79, 82, 10, 10), L('美国', 101, 98, 103, 9, 10)] },
  wavenet: { ...snapshot('wavenet'), kind: 'latency', rows: [L('香港', 72.79, 69, 78, 19, 19), L('台湾', 68, 60, 75, 8, 9), L('日本', 44.1, 42, 49, 10, 10), L('新加坡', null, null, null, 0, 9), L('美国', 103.44, 99, 109, 9, 9)] },
  yinxingren: { ...snapshot('yinxingren'), kind: 'latency', rows: [L('香港', 71.45, 70, 74, 20, 20), L('台湾', 61, 59, 63, 8, 8), L('日本', 42.4, 41, 45, 10, 10), L('新加坡', 79, 78, 80, 9, 10), L('美国', 101.9, 99, 107, 10, 10)] },
  tiziyun: { ...snapshot('tiziyun'), kind: 'latency', rows: [L('香港', 52.81, 49, 59, 16, 20), L('台湾', 36.2, 33, 40, 10, 10), L('日本', 42.38, 42, 43, 8, 10), L('新加坡', 20.5, 16, 29, 10, 10), L('美国', 102, 101, 104, 10, 10)] },
  breezenet: {
    ...bot('breezenet', 1400, 2137, '2026-07-19 18:38', '4.7.0'), kind: 'speed',
    rows: [S('香港', 468.91, 546.2, 97, 211, 15, 15), S('台湾', 73.28, 103, 151, 213, 4, 5), S('新加坡', 135.34, 401.25, 78, 96, 10, 10), S('日本', 79.73, 257.97, 135, 143, 9, 10), S('美国', 9.9, 21.03, 243, 250, 10, 10)],
  },
  dalaoyun: {
    ...bot('dalaoyun', 568, 1024, '2026-09-23 15:13', '4.6.3'), kind: 'speed',
    rows: [S('香港', 9.46, 24.58, 22, 233, 20, 20), S('台湾', 21.44, 24.07, 57, 149, 10, 10), S('新加坡', 22.36, 24, 63, 78, 10, 10), S('日本', 12.53, 22.53, 71, 91, 7, 10), S('美国', 18.25, 24.46, 176, 486, 10, 10)],
  },
};
