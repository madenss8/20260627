import { useState } from 'react';
import { App, Card, Col, List, Modal, Progress, Row, Statistic, Table, Tag, Tooltip, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  AlertOutlined,
  ArrowDownOutlined,
  ArrowUpOutlined,
  ExperimentOutlined,
  GoldOutlined,
  SafetyCertificateOutlined,
  WarningOutlined,
} from '@ant-design/icons';

const { Title, Text } = Typography;

type BatchStatus = 'producing' | 'inspecting' | 'packaging';

interface ProductionBatch {
  key: string;
  batchNo: string;
  product: string;
  line: string;
  progress: number;
  status: BatchStatus;
}

interface LineUtilization {
  name: string;
  value: number;
  color: string;
}

interface AlertItem {
  id: string;
  title: string;
  desc: string;
  level: '紧急' | '重要' | '提示';
}

const STATUS_META: Record<BatchStatus, { text: string; color: string }> = {
  producing: { text: '生产中', color: 'processing' },
  inspecting: { text: '质检中', color: 'warning' },
  packaging: { text: '包装中', color: 'success' },
};

const LEVEL_COLOR: Record<AlertItem['level'], string> = {
  紧急: 'red',
  重要: 'orange',
  提示: 'blue',
};

const outputTrend = [
  { day: '06-21', value: 182, target: 210, qualified: 98.2, shifts: 2 },
  { day: '06-22', value: 205, target: 210, qualified: 98.6, shifts: 3 },
  { day: '06-23', value: 198, target: 220, qualified: 97.9, shifts: 3 },
  { day: '06-24', value: 231, target: 220, qualified: 99.1, shifts: 3 },
  { day: '06-25', value: 224, target: 230, qualified: 98.4, shifts: 3 },
  { day: '06-26', value: 248, target: 230, qualified: 99.3, shifts: 3 },
  { day: '06-27', value: 256, target: 240, qualified: 99.0, shifts: 3 },
];

// 今日产量按产线拆解（合计 256.4 吨，与 KPI 一致）
const todayOutputByLine = [
  { line: '一号速冻产线', product: '速冻水饺 / 馄饨', value: 78.5, batches: 9 },
  { line: '二号灌装产线', product: '巴氏杀菌乳 / 酸奶', value: 64.2, batches: 7 },
  { line: '三号熟食产线', product: '即食鸡胸肉', value: 45.8, batches: 6 },
  { line: '四号烘焙产线', product: '面包 / 糕点', value: 38.6, batches: 8 },
  { line: '五号鲜切产线', product: '鲜切沙拉 / 净菜', value: 29.3, batches: 5 },
];
const todayOutputTotal = todayOutputByLine.reduce((s, d) => s + d.value, 0);

// 在产批次（合计 37）按工序状态拆解
const batchByStage = [
  { stage: '生产中', count: 18, color: '#2f9e44' },
  { stage: '质检中', count: 9, color: '#1677ff' },
  { stage: '包装中', count: 7, color: '#d4860b' },
  { stage: '待入库', count: 3, color: '#8c8c8c' },
];
const batchTotal = batchByStage.reduce((s, d) => s + d.count, 0);

// 今日质检合格率按检测类型拆解
const qualityByType = [
  { type: '微生物指标', total: 32, pass: 30 },
  { type: '理化指标', total: 28, pass: 26 },
  { type: '添加剂', total: 18, pass: 16 },
  { type: '农药残留', total: 15, pass: 13 },
  { type: '感官检验', total: 20, pass: 18 },
];

// 库存预警明细（合计 9 条）
type StockAlertType = '临期' | '低于安全库存' | '超储';
const stockAlerts: { name: string; warehouse: string; type: StockAlertType; desc: string }[] = [
  { name: '全脂奶粉', warehouse: '原料库 A', type: '临期', desc: '距到期 12 天' },
  { name: '冷鲜鸡胸肉', warehouse: '冷藏库 B', type: '临期', desc: '距到期 8 天' },
  { name: '速冻水饺成品', warehouse: '成品冷冻库', type: '临期', desc: '距到期 15 天' },
  { name: '乳清蛋白粉', warehouse: '原料库 A', type: '临期', desc: '距到期 10 天' },
  { name: '鲜鸡蛋', warehouse: '原料库 C', type: '低于安全库存', desc: '当前 320kg / 安全 500kg' },
  { name: '食用盐', warehouse: '辅料库', type: '低于安全库存', desc: '当前 80kg / 安全 200kg' },
  { name: '真空包装袋', warehouse: '包材库', type: '低于安全库存', desc: '当前 6 千个 / 安全 15 千个' },
  { name: 'PET 瓶坯', warehouse: '包材库', type: '低于安全库存', desc: '当前 9 千个 / 安全 20 千个' },
  { name: '白砂糖', warehouse: '原料库 A', type: '超储', desc: '当前 4.2 吨 / 上限 3 吨' },
];
const STOCK_ALERT_COLOR: Record<StockAlertType, string> = {
  临期: '#d4860b',
  低于安全库存: '#cf1322',
  超储: '#d48806',
};

type DetailKey = 'output' | 'batch' | 'quality' | 'stock' | null;

// 统一的「可点击数字」渲染：虚线下划线 + 手型 + 悬停提示
const clickableValue = (display: string, tip: string, onClick: () => void) => (
  <Tooltip title={tip}>
    <span
      onClick={onClick}
      style={{
        cursor: 'pointer',
        textDecoration: 'underline',
        textDecorationStyle: 'dotted',
        textUnderlineOffset: 4,
      }}
    >
      {display}
    </span>
  </Tooltip>
);

const lineUtilization: LineUtilization[] = [
  { name: '一号速冻产线', value: 92, color: '#2f9e44' },
  { name: '二号烘焙产线', value: 78, color: '#37b24d' },
  { name: '三号灌装产线', value: 64, color: '#f59f00' },
  { name: '四号肉制品产线', value: 88, color: '#2f9e44' },
  { name: '五号调味料产线', value: 47, color: '#e8590c' },
];

const inspectShares = [
  { name: '合格', value: 1268, color: '#2f9e44' },
  { name: '复检', value: 96, color: '#f59f00' },
  { name: '不合格', value: 41, color: '#e03131' },
];

const batches: ProductionBatch[] = [
  { key: '1', batchNo: 'PB20260627-001', product: '速冻三鲜水饺 500g', line: '一号速冻产线', progress: 86, status: 'producing' },
  { key: '2', batchNo: 'PB20260627-002', product: '全麦切片面包 400g', line: '二号烘焙产线', progress: 100, status: 'packaging' },
  { key: '3', batchNo: 'PB20260627-003', product: '鲜榨橙汁饮料 1L', line: '三号灌装产线', progress: 62, status: 'producing' },
  { key: '4', batchNo: 'PB20260627-004', product: '低温火腿肠 1kg', line: '四号肉制品产线', progress: 74, status: 'inspecting' },
  { key: '5', batchNo: 'PB20260627-005', product: '复合调味酱 230g', line: '五号调味料产线', progress: 38, status: 'producing' },
  { key: '6', batchNo: 'PB20260627-006', product: '手工奶香吐司 350g', line: '二号烘焙产线', progress: 95, status: 'inspecting' },
];

const alerts: AlertItem[] = [
  { id: 'a1', title: '冷库 A 区临期库存预警', desc: '速冻虾仁 320 箱将于 3 天内到期，建议优先排产出库', level: '紧急' },
  { id: 'a2', title: '二号烘焙产线设备点检', desc: '隧道炉温控探头读数偏差超阈值，待维保确认', level: '重要' },
  { id: 'a3', title: '质检异常 - 微生物超标', desc: 'PB20260626-018 复检菌落总数偏高，已暂扣待复核', level: '紧急' },
  { id: 'a4', title: '原料库低位预警', desc: '小麦粉库存低于安全水位（剩余 12%），请及时补货', level: '重要' },
  { id: 'a5', title: '灌装产线计量校准', desc: '三号灌装产线定量误差接近上限，建议今日内校准', level: '提示' },
  { id: 'a6', title: '冷链运输温度波动', desc: 'TC-0427 车次途中温度短时升至 -12℃，已记录待评估', level: '提示' },
];

const batchColumns: ColumnsType<ProductionBatch> = [
  { title: '批次号', dataIndex: 'batchNo', key: 'batchNo', width: 150 },
  { title: '产品', dataIndex: 'product', key: 'product' },
  { title: '产线', dataIndex: 'line', key: 'line', width: 130 },
  {
    title: '进度',
    dataIndex: 'progress',
    key: 'progress',
    width: 150,
    render: (v: number) => <Progress percent={v} size="small" />,
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 90,
    render: (s: BatchStatus) => <Tag color={STATUS_META[s].color}>{STATUS_META[s].text}</Tag>,
  },
];

function OutputChart() {
  const [active, setActive] = useState<number | null>(null);
  const width = 520;
  const height = 200;
  const padL = 36;
  const padR = 12;
  const padT = 16;
  const padB = 26;
  const maxV = 280;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  const stepX = innerW / (outputTrend.length - 1);
  const points = outputTrend.map((d, i) => {
    const x = padL + i * stepX;
    const y = padT + innerH - (d.value / maxV) * innerH;
    const prev = i > 0 ? outputTrend[i - 1].value : null;
    const delta = prev == null ? null : d.value - prev;
    const rate = Math.round((d.value / d.target) * 100);
    return { x, y, i, delta, rate, ...d };
  });
  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
  const gridVals = [0, 70, 140, 210, 280];

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} role="img">
      {gridVals.map((gv) => {
        const y = padT + innerH - (gv / maxV) * innerH;
        return (
          <g key={gv}>
            <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#eee" strokeWidth={1} />
            <text x={padL - 6} y={y + 4} fontSize={10} fill="#999" textAnchor="end">
              {gv}
            </text>
          </g>
        );
      })}
      <polyline points={polyline} fill="none" stroke="#2f9e44" strokeWidth={2.5} />
      {points.map((p) => {
        const isActive = active === p.i;
        return (
          <g key={p.day}>
            {isActive && (
              <line
                x1={p.x}
                y1={padT}
                x2={p.x}
                y2={padT + innerH}
                stroke="#2f9e44"
                strokeWidth={1}
                strokeDasharray="4 3"
                opacity={0.5}
              />
            )}
            <text x={p.x} y={p.y - 8} fontSize={10} fill="#2f9e44" textAnchor="middle">
              {p.value}
            </text>
            <text x={p.x} y={height - 8} fontSize={10} fill="#999" textAnchor="middle">
              {p.day}
            </text>
            <Tooltip
              title={
                <div style={{ fontSize: 12, lineHeight: 1.8 }}>
                  <div style={{ fontWeight: 600, marginBottom: 2 }}>2026-{p.day} 产量明细</div>
                  <div>实际产量：{p.value} 吨</div>
                  <div>
                    计划产量：{p.target} 吨（达成 {p.rate}%）
                  </div>
                  <div>
                    环比昨日：
                    {p.delta == null
                      ? '—'
                      : `${p.delta >= 0 ? '+' : ''}${p.delta} 吨`}
                  </div>
                  <div>良品率：{p.qualified}%</div>
                  <div>生产班次：{p.shifts} 班</div>
                </div>
              }
              onOpenChange={(o) =>
                setActive((cur) => (o ? p.i : cur === p.i ? null : cur))
              }
            >
              <g style={{ cursor: 'pointer' }}>
                <circle cx={p.x} cy={p.y} r={12} fill="transparent" />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isActive ? 5.5 : 3.5}
                  fill="#2f9e44"
                  stroke="#fff"
                  strokeWidth={isActive ? 2 : 0}
                />
              </g>
            </Tooltip>
          </g>
        );
      })}
    </svg>
  );
}

function InspectDonut() {
  const total = inspectShares.reduce((s, d) => s + d.value, 0);
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const segments = inspectShares.map((d) => {
    const frac = d.value / total;
    const seg = {
      color: d.color,
      dash: frac * circumference,
      gap: circumference - frac * circumference,
      rotation: (offset / circumference) * 360,
    };
    offset += frac * circumference;
    return seg;
  });
  const passRate = ((inspectShares[0].value / total) * 100).toFixed(1);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
      <svg width={150} height={150} viewBox="0 0 150 150">
        <g transform="translate(75,75)">
          {segments.map((s, i) => (
            <circle
              key={i}
              r={radius}
              fill="none"
              stroke={s.color}
              strokeWidth={18}
              strokeDasharray={`${s.dash} ${s.gap}`}
              transform={`rotate(${s.rotation - 90})`}
            />
          ))}
          <text x={0} y={-2} fontSize={22} fontWeight={600} fill="#2f9e44" textAnchor="middle">
            {passRate}%
          </text>
          <text x={0} y={18} fontSize={11} fill="#999" textAnchor="middle">
            合格率
          </text>
        </g>
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {inspectShares.map((d) => (
          <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 12, height: 12, borderRadius: 2, background: d.color, display: 'inline-block' }} />
            <Text>{d.name}</Text>
            <Text strong>{d.value}</Text>
            <Text type="secondary">批</Text>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { message } = App.useApp();
  const [detail, setDetail] = useState<DetailKey>(null);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <Title level={4} style={{ margin: 0 }}>
          控制台总览
        </Title>
        <Text type="secondary">食品加工生产运营实时概览 · 数据更新于 2026-06-27 14:30</Text>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="今日产量 (吨)"
              value={256.4}
              prefix={<GoldOutlined style={{ color: '#2f9e44' }} />}
              valueStyle={{ color: '#2f9e44' }}
              formatter={(value) =>
                clickableValue(Number(value).toFixed(1), '点击查看各产线产量明细', () =>
                  setDetail('output'),
                )
              }
            />
            <Text style={{ color: '#2f9e44' }}>
              <ArrowUpOutlined /> 3.2% 较昨日
            </Text>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="在产批次数"
              value={37}
              prefix={<ExperimentOutlined style={{ color: '#2f9e44' }} />}
              formatter={(value) =>
                clickableValue(String(value), '点击查看各工序批次分布', () => setDetail('batch'))
              }
            />
            <Text style={{ color: '#2f9e44' }}>
              <ArrowUpOutlined /> 5 较昨日
            </Text>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="今日质检合格率 (%)"
              value={90.2}
              prefix={<SafetyCertificateOutlined style={{ color: '#2f9e44' }} />}
              valueStyle={{ color: '#2f9e44' }}
              formatter={(value) =>
                clickableValue(Number(value).toFixed(1), '点击查看各检测类型合格率', () =>
                  setDetail('quality'),
                )
              }
            />
            <Text type="danger">
              <ArrowDownOutlined /> 0.8% 较昨日
            </Text>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="库存预警条目数"
              value={9}
              prefix={<WarningOutlined style={{ color: '#e8590c' }} />}
              valueStyle={{ color: '#e8590c' }}
              formatter={(value) =>
                clickableValue(String(value), '点击查看库存预警明细', () => setDetail('stock'))
              }
            />
            <Text type="danger">
              <ArrowUpOutlined /> 2 较昨日
            </Text>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={10}>
          <Card title="近 7 日产量趋势 (吨)" styles={{ body: { paddingTop: 8 } }}>
            <OutputChart />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="各产线产能利用率">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {lineUtilization.map((l) => (
                <div key={l.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Text>{l.name}</Text>
                    <Text strong>{l.value}%</Text>
                  </div>
                  <Progress percent={l.value} strokeColor={l.color} showInfo={false} />
                </div>
              ))}
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={6}>
          <Card title="质检结果占比">
            <InspectDonut />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card title="今日重点生产批次">
            <Table
              rowKey="key"
              columns={batchColumns}
              dataSource={batches}
              size="small"
              pagination={false}
            />
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="待处理预警">
            <List
              itemLayout="horizontal"
              dataSource={alerts}
              renderItem={(item) => (
                <List.Item
                  style={{ cursor: 'pointer' }}
                  onClick={() => message.info(`查看预警：${item.title}`)}
                >
                  <List.Item.Meta
                    avatar={<AlertOutlined style={{ color: LEVEL_COLOR[item.level], fontSize: 18 }} />}
                    title={
                      <span>
                        <Tag color={LEVEL_COLOR[item.level]}>{item.level}</Tag>
                        {item.title}
                      </span>
                    }
                    description={item.desc}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      <Modal
        title="今日产量明细 · 各产线拆解（2026-06-27）"
        open={detail === 'output'}
        onCancel={() => setDetail(null)}
        footer={null}
        width={620}
      >
        <Table
          rowKey="line"
          size="small"
          pagination={false}
          dataSource={todayOutputByLine}
          columns={[
            { title: '生产线', dataIndex: 'line', key: 'line' },
            { title: '主要产品', dataIndex: 'product', key: 'product' },
            { title: '完工批次', dataIndex: 'batches', key: 'batches', width: 90, align: 'center' },
            {
              title: '产量 (吨)',
              dataIndex: 'value',
              key: 'value',
              width: 100,
              align: 'right',
              render: (v: number) => <Text strong>{v.toFixed(1)}</Text>,
            },
            {
              title: '占比',
              key: 'ratio',
              width: 140,
              render: (_, r) => (
                <Progress
                  percent={Math.round((r.value / todayOutputTotal) * 100)}
                  size="small"
                  strokeColor="#2f9e44"
                />
              ),
            },
          ]}
          summary={() => (
            <Table.Summary.Row>
              <Table.Summary.Cell index={0} colSpan={3}>
                <Text strong>合计</Text>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={3} align="right">
                <Text strong style={{ color: '#2f9e44' }}>
                  {todayOutputTotal.toFixed(1)}
                </Text>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={4}>
                <Text type="secondary">100%</Text>
              </Table.Summary.Cell>
            </Table.Summary.Row>
          )}
        />
      </Modal>

      <Modal
        title="在产批次分布 · 按工序状态（2026-06-27）"
        open={detail === 'batch'}
        onCancel={() => setDetail(null)}
        footer={null}
        width={560}
      >
        <Table
          rowKey="stage"
          size="small"
          pagination={false}
          dataSource={batchByStage}
          columns={[
            {
              title: '工序状态',
              dataIndex: 'stage',
              key: 'stage',
              render: (s: string, r) => <Tag color={r.color}>{s}</Tag>,
            },
            { title: '批次数', dataIndex: 'count', key: 'count', width: 100, align: 'center' },
            {
              title: '占比',
              key: 'ratio',
              width: 200,
              render: (_, r) => (
                <Progress
                  percent={Math.round((r.count / batchTotal) * 100)}
                  size="small"
                  strokeColor={r.color}
                />
              ),
            },
          ]}
          summary={() => (
            <Table.Summary.Row>
              <Table.Summary.Cell index={0}>
                <Text strong>合计</Text>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={1} align="center">
                <Text strong style={{ color: '#2f9e44' }}>
                  {batchTotal}
                </Text>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={2}>
                <Text type="secondary">100%</Text>
              </Table.Summary.Cell>
            </Table.Summary.Row>
          )}
        />
      </Modal>

      <Modal
        title="今日质检合格率 · 按检测类型（综合 90.2%）"
        open={detail === 'quality'}
        onCancel={() => setDetail(null)}
        footer={null}
        width={620}
      >
        <Table
          rowKey="type"
          size="small"
          pagination={false}
          dataSource={qualityByType}
          columns={[
            { title: '检测类型', dataIndex: 'type', key: 'type' },
            { title: '检测批次', dataIndex: 'total', key: 'total', width: 90, align: 'center' },
            { title: '合格', dataIndex: 'pass', key: 'pass', width: 80, align: 'center' },
            {
              title: '合格率',
              key: 'rate',
              width: 200,
              render: (_, r) => {
                const rate = Math.round((r.pass / r.total) * 1000) / 10;
                return (
                  <Progress
                    percent={rate}
                    size="small"
                    strokeColor={rate >= 90 ? '#2f9e44' : '#d4860b'}
                  />
                );
              },
            },
          ]}
        />
      </Modal>

      <Modal
        title="库存预警明细 · 共 9 条（2026-06-27）"
        open={detail === 'stock'}
        onCancel={() => setDetail(null)}
        footer={null}
        width={640}
      >
        <Table
          rowKey="name"
          size="small"
          pagination={false}
          dataSource={stockAlerts}
          columns={[
            { title: '物料名称', dataIndex: 'name', key: 'name' },
            { title: '所属仓库', dataIndex: 'warehouse', key: 'warehouse', width: 120 },
            {
              title: '预警类型',
              dataIndex: 'type',
              key: 'type',
              width: 120,
              render: (t: StockAlertType) => <Tag color={STOCK_ALERT_COLOR[t]}>{t}</Tag>,
            },
            { title: '说明', dataIndex: 'desc', key: 'desc' },
          ]}
        />
      </Modal>
    </div>
  );
}
