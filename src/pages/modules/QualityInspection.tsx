import { useMemo, useState } from 'react';
import {
  App,
  Card,
  Col,
  Drawer,
  Input,
  Row,
  Select,
  Space,
  Statistic,
  Steps,
  Table,
  Tag,
  Typography,
} from 'antd';
import {
  CheckCircleOutlined,
  ExperimentOutlined,
  SafetyCertificateOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { Title, Paragraph, Text } = Typography;

type InspectType =
  | '微生物'
  | '添加剂'
  | '重金属'
  | '农药残留'
  | '感官'
  | '理化指标';

type ResultType = '合格' | '复检' | '不合格';

type ItemVerdict = '合格' | '临界' | '不合格';

interface InspectItem {
  name: string;
  standard: string;
  measured: string;
  unit: string;
  verdict: ItemVerdict;
}

interface TraceNode {
  title: string;
  desc: string;
}

interface InspectRecord {
  id: string;
  batchNo: string;
  product: string;
  type: InspectType;
  itemCount: number;
  inspector: string;
  time: string;
  result: ResultType;
  items: InspectItem[];
  trace: TraceNode[];
}

const resultColor: Record<ResultType, string> = {
  合格: 'green',
  复检: 'orange',
  不合格: 'red',
};

const verdictColor: Record<ItemVerdict, string> = {
  合格: 'green',
  临界: 'orange',
  不合格: 'red',
};

const TYPE_OPTIONS: InspectType[] = [
  '微生物',
  '添加剂',
  '重金属',
  '农药残留',
  '感官',
  '理化指标',
];

const RESULT_OPTIONS: ResultType[] = ['合格', '复检', '不合格'];

function buildTrace(
  material: string,
  process: string,
  pack: string,
): TraceNode[] {
  return [
    { title: '原料入库', desc: material },
    { title: '加工生产', desc: process },
    { title: '内包装', desc: pack },
    { title: '质检抽样', desc: '按 GB 标准抽样送检' },
  ];
}

const DATA: InspectRecord[] = [
  {
    id: 'QC-20260627-001',
    batchNo: 'PB-2026-0627-A1',
    product: '香辣牛肉酱 230g',
    type: '微生物',
    itemCount: 4,
    inspector: '李建国',
    time: '2026-06-27 08:12:00',
    result: '合格',
    items: [
      { name: '菌落总数', standard: '≤30000', measured: '8600', unit: 'CFU/g', verdict: '合格' },
      { name: '大肠菌群', standard: '≤100', measured: '20', unit: 'CFU/g', verdict: '合格' },
      { name: '金黄色葡萄球菌', standard: '不得检出', measured: '未检出', unit: '/25g', verdict: '合格' },
      { name: '沙门氏菌', standard: '不得检出', measured: '未检出', unit: '/25g', verdict: '合格' },
    ],
    trace: buildTrace('内蒙黄牛后腿肉，供应商：草原牧业', '炒制锅 3# 线，121℃灭菌', '玻璃瓶真空封装'),
  },
  {
    id: 'QC-20260627-002',
    batchNo: 'PB-2026-0627-A2',
    product: '原味坚果燕麦片 500g',
    type: '理化指标',
    itemCount: 5,
    inspector: '王雪梅',
    time: '2026-06-27 08:40:00',
    result: '合格',
    items: [
      { name: '水分', standard: '≤6.0', measured: '4.8', unit: '%', verdict: '合格' },
      { name: '蛋白质', standard: '≥9.0', measured: '11.2', unit: 'g/100g', verdict: '合格' },
      { name: '脂肪', standard: '≤20.0', measured: '15.6', unit: 'g/100g', verdict: '合格' },
      { name: '酸价', standard: '≤3.0', measured: '1.2', unit: 'mg/g', verdict: '合格' },
      { name: '过氧化值', standard: '≤0.25', measured: '0.08', unit: 'g/100g', verdict: '合格' },
    ],
    trace: buildTrace('燕麦+混合坚果，供应商：丰谷粮油', '烘焙线 2#，热风干燥', '复合膜袋充氮包装'),
  },
  {
    id: 'QC-20260627-003',
    batchNo: 'PB-2026-0627-B1',
    product: '低温酸奶 180g',
    type: '添加剂',
    itemCount: 3,
    inspector: '陈志远',
    time: '2026-06-27 09:05:00',
    result: '复检',
    items: [
      { name: '山梨酸', standard: '≤0.5', measured: '0.48', unit: 'g/kg', verdict: '临界' },
      { name: '苯甲酸', standard: '不得检出', measured: '未检出', unit: 'g/kg', verdict: '合格' },
      { name: '糖精钠', standard: '不得检出', measured: '未检出', unit: 'g/kg', verdict: '合格' },
    ],
    trace: buildTrace('生牛乳，供应商：晨光牧场', '巴氏杀菌+发酵罐 5#', 'PP 杯热合封口'),
  },
  {
    id: 'QC-20260627-004',
    batchNo: 'PB-2026-0626-C3',
    product: '速冻水饺（猪肉白菜）',
    type: '微生物',
    itemCount: 4,
    inspector: '李建国',
    time: '2026-06-27 09:30:00',
    result: '不合格',
    items: [
      { name: '菌落总数', standard: '≤100000', measured: '186000', unit: 'CFU/g', verdict: '不合格' },
      { name: '大肠菌群', standard: '≤100', measured: '150', unit: 'CFU/g', verdict: '不合格' },
      { name: '金黄色葡萄球菌', standard: '不得检出', measured: '未检出', unit: '/25g', verdict: '合格' },
      { name: '沙门氏菌', standard: '不得检出', measured: '未检出', unit: '/25g', verdict: '合格' },
    ],
    trace: buildTrace('猪前腿肉+大白菜，供应商：双汇/本地菜农', '速冻隧道 -35℃', '复合膜袋封装'),
  },
  {
    id: 'QC-20260627-005',
    batchNo: 'PB-2026-0627-D2',
    product: '冰糖雪梨饮料 500ml',
    type: '感官',
    itemCount: 4,
    inspector: '赵敏',
    time: '2026-06-27 10:02:00',
    result: '合格',
    items: [
      { name: '色泽', standard: '淡黄透明', measured: '淡黄透明', unit: '-', verdict: '合格' },
      { name: '滋味', standard: '清甜无异味', measured: '清甜正常', unit: '-', verdict: '合格' },
      { name: '气味', standard: '梨香纯正', measured: '梨香纯正', unit: '-', verdict: '合格' },
      { name: '杂质', standard: '无可见外来物', measured: '无', unit: '-', verdict: '合格' },
    ],
    trace: buildTrace('浓缩梨汁+冰糖，供应商：丰元食品', '调配罐+UHT 灭菌', 'PET 瓶热灌装'),
  },
  {
    id: 'QC-20260627-006',
    batchNo: 'PB-2026-0625-E1',
    product: '即食海带丝 150g',
    type: '重金属',
    itemCount: 3,
    inspector: '王雪梅',
    time: '2026-06-27 10:35:00',
    result: '合格',
    items: [
      { name: '铅(Pb)', standard: '≤1.0', measured: '0.32', unit: 'mg/kg', verdict: '合格' },
      { name: '镉(Cd)', standard: '≤0.5', measured: '0.18', unit: 'mg/kg', verdict: '合格' },
      { name: '无机砷', standard: '≤0.5', measured: '0.21', unit: 'mg/kg', verdict: '合格' },
    ],
    trace: buildTrace('干海带，供应商：海珍水产', '泡发+调味拌制', '铝箔袋抽真空'),
  },
  {
    id: 'QC-20260627-007',
    batchNo: 'PB-2026-0627-F4',
    product: '有机西兰花（净菜）',
    type: '农药残留',
    itemCount: 4,
    inspector: '陈志远',
    time: '2026-06-27 11:08:00',
    result: '复检',
    items: [
      { name: '毒死蜱', standard: '≤0.01', measured: '0.009', unit: 'mg/kg', verdict: '临界' },
      { name: '氯氟氰菊酯', standard: '≤0.2', measured: '0.05', unit: 'mg/kg', verdict: '合格' },
      { name: '多菌灵', standard: '≤0.5', measured: '0.12', unit: 'mg/kg', verdict: '合格' },
      { name: '敌敌畏', standard: '不得检出', measured: '未检出', unit: 'mg/kg', verdict: '合格' },
    ],
    trace: buildTrace('有机西兰花，供应商：绿野农场', '清洗+切分+预冷', '气调保鲜盒封装'),
  },
  {
    id: 'QC-20260627-008',
    batchNo: 'PB-2026-0627-G2',
    product: '全麦吐司面包',
    type: '理化指标',
    itemCount: 4,
    inspector: '赵敏',
    time: '2026-06-27 11:45:00',
    result: '合格',
    items: [
      { name: '水分', standard: '≤45.0', measured: '38.5', unit: '%', verdict: '合格' },
      { name: '酸度', standard: '≤6.0', measured: '3.1', unit: '°T', verdict: '合格' },
      { name: '比容', standard: '≥3.5', measured: '4.2', unit: 'mL/g', verdict: '合格' },
      { name: '铝残留', standard: '≤100', measured: '未检出', unit: 'mg/kg', verdict: '合格' },
    ],
    trace: buildTrace('全麦粉，供应商：金麦面业', '和面+发酵+烘烤 200℃', '塑封袋封口'),
  },
  {
    id: 'QC-20260626-009',
    batchNo: 'PB-2026-0626-H1',
    product: '香肠（烤肠）1kg',
    type: '添加剂',
    itemCount: 4,
    inspector: '李建国',
    time: '2026-06-26 15:20:00',
    result: '不合格',
    items: [
      { name: '亚硝酸盐', standard: '≤30', measured: '42', unit: 'mg/kg', verdict: '不合格' },
      { name: '山梨酸', standard: '≤1.5', measured: '0.9', unit: 'g/kg', verdict: '合格' },
      { name: '胭脂红', standard: '≤0.025', measured: '0.012', unit: 'g/kg', verdict: '合格' },
      { name: '诱惑红', standard: '不得检出', measured: '未检出', unit: 'g/kg', verdict: '合格' },
    ],
    trace: buildTrace('猪肉糜，供应商：双汇', '斩拌+灌肠+蒸煮', '收缩膜真空封装'),
  },
  {
    id: 'QC-20260626-010',
    batchNo: 'PB-2026-0626-I3',
    product: '纯净饮用水 550ml',
    type: '微生物',
    itemCount: 3,
    inspector: '王雪梅',
    time: '2026-06-26 16:05:00',
    result: '合格',
    items: [
      { name: '菌落总数', standard: '≤50', measured: '6', unit: 'CFU/mL', verdict: '合格' },
      { name: '大肠菌群', standard: '不得检出', measured: '未检出', unit: 'CFU/100mL', verdict: '合格' },
      { name: '铜绿假单胞菌', standard: '不得检出', measured: '未检出', unit: 'CFU/250mL', verdict: '合格' },
    ],
    trace: buildTrace('深层地下水', '反渗透+臭氧消毒', 'PET 瓶无菌灌装'),
  },
  {
    id: 'QC-20260626-011',
    batchNo: 'PB-2026-0626-J2',
    product: '花生油 5L',
    type: '理化指标',
    itemCount: 4,
    inspector: '陈志远',
    time: '2026-06-26 16:50:00',
    result: '合格',
    items: [
      { name: '酸价', standard: '≤3.0', measured: '1.4', unit: 'mg/g', verdict: '合格' },
      { name: '过氧化值', standard: '≤0.25', measured: '0.06', unit: 'g/100g', verdict: '合格' },
      { name: '黄曲霉毒素B1', standard: '≤20', measured: '3.2', unit: 'μg/kg', verdict: '合格' },
      { name: '溶剂残留', standard: '不得检出', measured: '未检出', unit: 'mg/kg', verdict: '合格' },
    ],
    trace: buildTrace('压榨花生，供应商：鲁花原料基地', '压榨+精炼', '塑料桶灌装'),
  },
  {
    id: 'QC-20260626-012',
    batchNo: 'PB-2026-0626-K1',
    product: '草莓果酱 250g',
    type: '感官',
    itemCount: 4,
    inspector: '赵敏',
    time: '2026-06-26 17:30:00',
    result: '复检',
    items: [
      { name: '色泽', standard: '红亮均匀', measured: '略偏暗', unit: '-', verdict: '临界' },
      { name: '组织状态', standard: '酱体细腻', measured: '细腻', unit: '-', verdict: '合格' },
      { name: '滋味', standard: '酸甜适口', measured: '正常', unit: '-', verdict: '合格' },
      { name: '杂质', standard: '无外来物', measured: '无', unit: '-', verdict: '合格' },
    ],
    trace: buildTrace('鲜草莓，供应商：莓好农庄', '熬制浓缩+杀菌', '玻璃瓶热灌装封盖'),
  },
  {
    id: 'QC-20260625-013',
    batchNo: 'PB-2026-0625-L4',
    product: '糙米 2.5kg',
    type: '重金属',
    itemCount: 3,
    inspector: '李建国',
    time: '2026-06-25 14:10:00',
    result: '合格',
    items: [
      { name: '镉(Cd)', standard: '≤0.2', measured: '0.09', unit: 'mg/kg', verdict: '合格' },
      { name: '铅(Pb)', standard: '≤0.2', measured: '0.05', unit: 'mg/kg', verdict: '合格' },
      { name: '无机砷', standard: '≤0.2', measured: '0.07', unit: 'mg/kg', verdict: '合格' },
    ],
    trace: buildTrace('稻谷，供应商：东北粮源', '碾米+色选', '真空米砖包装'),
  },
  {
    id: 'QC-20260625-014',
    batchNo: 'PB-2026-0625-M2',
    product: '鲜橙汁 NFC 300ml',
    type: '农药残留',
    itemCount: 4,
    inspector: '王雪梅',
    time: '2026-06-25 15:00:00',
    result: '合格',
    items: [
      { name: '联苯', standard: '≤0.5', measured: '0.08', unit: 'mg/kg', verdict: '合格' },
      { name: '咪鲜胺', standard: '≤10', measured: '1.2', unit: 'mg/kg', verdict: '合格' },
      { name: '多菌灵', standard: '≤0.5', measured: '0.10', unit: 'mg/kg', verdict: '合格' },
      { name: '毒死蜱', standard: '≤0.01', measured: '未检出', unit: 'mg/kg', verdict: '合格' },
    ],
    trace: buildTrace('鲜橙，供应商：赣南果业', '榨汁+巴氏杀菌', '冷链 PET 瓶灌装'),
  },
  {
    id: 'QC-20260625-015',
    batchNo: 'PB-2026-0625-N1',
    product: '辣条（调味面制品）',
    type: '添加剂',
    itemCount: 4,
    inspector: '陈志远',
    time: '2026-06-25 16:20:00',
    result: '合格',
    items: [
      { name: '脱氢乙酸', standard: '≤0.5', measured: '0.21', unit: 'g/kg', verdict: '合格' },
      { name: '糖精钠', standard: '≤0.15', measured: '0.04', unit: 'g/kg', verdict: '合格' },
      { name: '甜蜜素', standard: '≤0.65', measured: '0.18', unit: 'g/kg', verdict: '合格' },
      { name: '柠檬黄', standard: '不得检出', measured: '未检出', unit: 'g/kg', verdict: '合格' },
    ],
    trace: buildTrace('小麦粉+辣椒，供应商：本地原料', '挤压熟化+调味', '复合膜袋充氮封装'),
  },
];

export default function QualityInspection() {
  const { message } = App.useApp();
  const [keyword, setKeyword] = useState('');
  const [typeFilter, setTypeFilter] = useState<InspectType | undefined>(undefined);
  const [resultFilter, setResultFilter] = useState<ResultType | undefined>(undefined);
  const [current, setCurrent] = useState<InspectRecord | null>(null);
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return DATA.filter((d) => {
      const matchKw =
        !kw ||
        d.batchNo.toLowerCase().includes(kw) ||
        d.product.toLowerCase().includes(kw) ||
        d.id.toLowerCase().includes(kw);
      const matchType = !typeFilter || d.type === typeFilter;
      const matchResult = !resultFilter || d.result === resultFilter;
      return matchKw && matchType && matchResult;
    });
  }, [keyword, typeFilter, resultFilter]);

  const stats = useMemo(() => {
    const today = '2026-06-27';
    const todayList = DATA.filter((d) => d.time.startsWith(today));
    const total = todayList.length;
    const pass = todayList.filter((d) => d.result === '合格').length;
    const recheck = todayList.filter((d) => d.result === '复检').length;
    const fail = todayList.filter((d) => d.result === '不合格').length;
    const passRate = total ? Math.round((pass / total) * 1000) / 10 : 0;
    return { total, passRate, recheck, fail };
  }, []);

  const openDetail = (record: InspectRecord) => {
    setCurrent(record);
    setOpen(true);
  };

  const columns: ColumnsType<InspectRecord> = [
    { title: '检测单号', dataIndex: 'id', key: 'id', width: 160, fixed: 'left' },
    { title: '关联生产批次', dataIndex: 'batchNo', key: 'batchNo', width: 160 },
    { title: '产品名称', dataIndex: 'product', key: 'product', width: 190 },
    {
      title: '检测类型',
      dataIndex: 'type',
      key: 'type',
      width: 110,
      render: (t: InspectType) => <Tag color="blue">{t}</Tag>,
    },
    { title: '检测项数', dataIndex: 'itemCount', key: 'itemCount', width: 90, align: 'center' },
    { title: '检测员', dataIndex: 'inspector', key: 'inspector', width: 100 },
    {
      title: '检测时间',
      dataIndex: 'time',
      key: 'time',
      width: 160,
      render: (t: string) => dayjs(t).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '结果',
      dataIndex: 'result',
      key: 'result',
      width: 90,
      render: (r: ResultType) => <Tag color={resultColor[r]}>{r}</Tag>,
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      fixed: 'right',
      render: (_, record) => (
        <a
          onClick={() => {
            openDetail(record);
            message.info(`查看 ${record.id} 检测详情`);
          }}
        >
          查看详情
        </a>
      ),
    },
  ];

  const itemColumns: ColumnsType<InspectItem> = [
    { title: '指标名称', dataIndex: 'name', key: 'name' },
    { title: '标准值/范围', dataIndex: 'standard', key: 'standard' },
    { title: '实测值', dataIndex: 'measured', key: 'measured' },
    { title: '单位', dataIndex: 'unit', key: 'unit', width: 90 },
    {
      title: '单项判定',
      dataIndex: 'verdict',
      key: 'verdict',
      width: 100,
      render: (v: ItemVerdict) => <Tag color={verdictColor[v]}>{v}</Tag>,
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <Title level={4} style={{ marginBottom: 4 }}>
          质量安全检测
        </Title>
        <Paragraph type="secondary" style={{ marginBottom: 0 }}>
          覆盖微生物、添加剂、重金属、农药残留、感官及理化指标的全项检测，关联生产批次实现从原料到成品的全链路质量追溯。
        </Paragraph>
      </div>

      <Row gutter={16}>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="今日检测批次"
              value={stats.total}
              prefix={<ExperimentOutlined style={{ color: '#2f9e44' }} />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="今日合格率"
              value={stats.passRate}
              precision={1}
              suffix="%"
              valueStyle={{ color: '#2f9e44' }}
              prefix={<SafetyCertificateOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="待检/复检"
              value={stats.recheck}
              valueStyle={{ color: '#e8590c' }}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="今日不合格数"
              value={stats.fail}
              valueStyle={{ color: '#e03131' }}
              prefix={<WarningOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Card>
        <Space wrap style={{ marginBottom: 16 }}>
          <Input.Search
            allowClear
            placeholder="搜索批次号 / 产品 / 检测单号"
            style={{ width: 260 }}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <Select
            allowClear
            placeholder="检测类型"
            style={{ width: 160 }}
            value={typeFilter}
            onChange={(v) => setTypeFilter(v)}
            options={TYPE_OPTIONS.map((t) => ({ label: t, value: t }))}
          />
          <Select
            allowClear
            placeholder="检测结果"
            style={{ width: 140 }}
            value={resultFilter}
            onChange={(v) => setResultFilter(v)}
            options={RESULT_OPTIONS.map((r) => ({ label: r, value: r }))}
          />
        </Space>

        <Table<InspectRecord>
          rowKey="id"
          columns={columns}
          dataSource={filtered}
          scroll={{ x: 1160 }}
          pagination={{ pageSize: 8, showSizeChanger: false }}
          size="middle"
        />
      </Card>

      <Drawer
        title={current ? `检测详情 · ${current.id}` : '检测详情'}
        width={680}
        open={open}
        onClose={() => setOpen(false)}
        destroyOnClose
      >
        {current && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <Card size="small" title="基本信息">
              <Row gutter={[8, 8]}>
                <Col span={12}>
                  <Text type="secondary">产品名称：</Text>
                  {current.product}
                </Col>
                <Col span={12}>
                  <Text type="secondary">关联批次：</Text>
                  {current.batchNo}
                </Col>
                <Col span={12}>
                  <Text type="secondary">检测类型：</Text>
                  <Tag color="blue">{current.type}</Tag>
                </Col>
                <Col span={12}>
                  <Text type="secondary">检测员：</Text>
                  {current.inspector}
                </Col>
                <Col span={12}>
                  <Text type="secondary">检测时间：</Text>
                  {dayjs(current.time).format('YYYY-MM-DD HH:mm')}
                </Col>
                <Col span={12}>
                  <Text type="secondary">综合结果：</Text>
                  <Tag color={resultColor[current.result]}>{current.result}</Tag>
                </Col>
              </Row>
            </Card>

            <Card size="small" title="检测指标明细">
              <Table<InspectItem>
                rowKey="name"
                columns={itemColumns}
                dataSource={current.items}
                pagination={false}
                size="small"
              />
            </Card>

            <Card size="small" title="批次溯源链路">
              <Steps
                direction="vertical"
                size="small"
                current={current.trace.length - 1}
                items={current.trace.map((n) => ({
                  title: n.title,
                  description: n.desc,
                }))}
              />
            </Card>
          </div>
        )}
      </Drawer>
    </div>
  );
}
