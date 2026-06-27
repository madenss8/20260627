import { useMemo, useState } from 'react';
import {
  App,
  Button,
  Card,
  Col,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  Segmented,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
} from 'antd';
import {
  AlertOutlined,
  AppstoreOutlined,
  ClockCircleOutlined,
  ImportOutlined,
  ExportOutlined,
  SwapOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { Title, Paragraph, Text } = Typography;

type Category = '原料库' | '成品库' | '包材库';

interface StockItem {
  code: string;
  name: string;
  category: Category;
  batch: string;
  location: string;
  qty: number;
  unit: string;
  safeQty: number;
  produceDate: string; // YYYY-MM-DD
  expireDate: string; // YYYY-MM-DD
}

const CATEGORY_COLOR: Record<Category, string> = {
  原料库: 'green',
  成品库: 'blue',
  包材库: 'purple',
};

// 写死的 Mock 数据（基于今日 2026-06-27 设计了正常/临期/超储/库存预警等多种情形）
const MOCK_DATA: StockItem[] = [
  { code: 'RM-1001', name: '冷鲜鸡胸肉', category: '原料库', batch: 'B260601-A', location: 'A-冷库-01', qty: 320, unit: 'kg', safeQty: 200, produceDate: '2026-06-20', expireDate: '2026-07-05' },
  { code: 'RM-1002', name: '全脂奶粉', category: '原料库', batch: 'B260418-C', location: 'A-常温-03', qty: 80, unit: '袋', safeQty: 120, produceDate: '2026-04-18', expireDate: '2027-04-17' },
  { code: 'RM-1003', name: '精制白砂糖', category: '原料库', batch: 'B260510-B', location: 'A-常温-05', qty: 1500, unit: 'kg', safeQty: 400, produceDate: '2026-05-10', expireDate: '2028-05-09' },
  { code: 'RM-1004', name: '一级大豆油', category: '原料库', batch: 'B260605-D', location: 'A-常温-07', qty: 60, unit: '桶', safeQty: 50, produceDate: '2026-06-05', expireDate: '2027-06-04' },
  { code: 'RM-1005', name: '食用碘盐', category: '原料库', batch: 'B260322-A', location: 'A-常温-02', qty: 900, unit: 'kg', safeQty: 300, produceDate: '2026-03-22', expireDate: '2029-03-21' },
  { code: 'RM-1006', name: '新鲜鸡蛋液', category: '原料库', batch: 'B260622-E', location: 'A-冷库-02', qty: 45, unit: 'kg', safeQty: 100, produceDate: '2026-06-22', expireDate: '2026-07-02' },
  { code: 'RM-1007', name: '酵母粉', category: '原料库', batch: 'B260601-F', location: 'A-常温-09', qty: 30, unit: 'kg', safeQty: 20, produceDate: '2026-06-01', expireDate: '2026-12-01' },
  { code: 'FG-2001', name: '原味全麦面包', category: '成品库', batch: 'P260626-A', location: 'C-成品-01', qty: 1200, unit: '袋', safeQty: 500, produceDate: '2026-06-26', expireDate: '2026-07-04' },
  { code: 'FG-2002', name: '巧克力夹心饼干', category: '成品库', batch: 'P260610-B', location: 'C-成品-03', qty: 4200, unit: '盒', safeQty: 1000, produceDate: '2026-06-10', expireDate: '2026-12-10' },
  { code: 'FG-2003', name: '常温酸奶（原味）', category: '成品库', batch: 'P260624-C', location: 'C-成品-05', qty: 260, unit: '箱', safeQty: 300, produceDate: '2026-06-24', expireDate: '2026-09-24' },
  { code: 'FG-2004', name: '速冻水饺（猪肉白菜）', category: '成品库', batch: 'P260618-D', location: 'C-冷库-01', qty: 880, unit: '袋', safeQty: 400, produceDate: '2026-06-18', expireDate: '2027-06-18' },
  { code: 'FG-2005', name: '即食鸡胸肉（黑椒）', category: '成品库', batch: 'P260620-E', location: 'C-成品-07', qty: 150, unit: '袋', safeQty: 250, produceDate: '2026-06-20', expireDate: '2026-07-08' },
  { code: 'FG-2006', name: '鲜牛奶（巴氏）', category: '成品库', batch: 'P260627-F', location: 'C-冷库-02', qty: 520, unit: '瓶', safeQty: 200, produceDate: '2026-06-27', expireDate: '2026-07-03' },
  { code: 'PK-3001', name: '真空复合包装袋', category: '包材库', batch: 'K260401-A', location: 'B-包材-01', qty: 35000, unit: '只', safeQty: 10000, produceDate: '2026-04-01', expireDate: '2028-03-31' },
  { code: 'PK-3002', name: '马口铁罐头空罐', category: '包材库', batch: 'K260520-B', location: 'B-包材-03', qty: 5000, unit: '只', safeQty: 8000, produceDate: '2026-05-20', expireDate: '2029-05-19' },
  { code: 'PK-3003', name: '彩印纸盒（饼干）', category: '包材库', batch: 'K260315-C', location: 'B-包材-05', qty: 120000, unit: '个', safeQty: 30000, produceDate: '2026-03-15', expireDate: '2030-03-14' },
  { code: 'PK-3004', name: '食品级标签贴纸', category: '包材库', batch: 'K260610-D', location: 'B-包材-07', qty: 18000, unit: '卷', safeQty: 5000, produceDate: '2026-06-10', expireDate: '2031-06-09' },
];

type StatusKey = '正常' | '库存预警' | '临期' | '超储';

const STATUS_OPTIONS: StatusKey[] = ['正常', '库存预警', '临期', '超储'];

interface ComputedItem extends StockItem {
  remainDays: number;
  status: StatusKey;
}

function computeStatus(item: StockItem, today: dayjs.Dayjs): ComputedItem {
  const remainDays = dayjs(item.expireDate).startOf('day').diff(today.startOf('day'), 'day');
  let status: StatusKey = '正常';
  if (item.qty < item.safeQty) {
    status = '库存预警';
  } else if (remainDays <= 15) {
    status = '临期';
  } else if (item.qty > item.safeQty * 5) {
    status = '超储';
  }
  return { ...item, remainDays, status };
}

const STATUS_COLOR: Record<StatusKey, string> = {
  正常: 'green',
  库存预警: 'red',
  临期: 'orange',
  超储: 'gold',
};

export default function Warehouse() {
  const { message } = App.useApp();
  const today = useMemo(() => dayjs('2026-06-27'), []);

  const [activeCat, setActiveCat] = useState<Category>('原料库');
  const [keyword, setKeyword] = useState('');
  const [catFilter, setCatFilter] = useState<string | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<StatusKey | undefined>(undefined);

  const [ioOpen, setIoOpen] = useState(false);
  const [ioType, setIoType] = useState<'入库' | '出库'>('入库');
  const [form] = Form.useForm();

  const computed = useMemo(
    () => MOCK_DATA.map((it) => computeStatus(it, today)),
    [today],
  );

  // 顶部统计
  const stats = useMemo(() => {
    const kinds = computed.length;
    const nearExpire = computed.filter((c) => c.status === '临期').length;
    const lowStock = computed.filter((c) => c.status === '库存预警').length;
    return { kinds, nearExpire, lowStock, ioCount: 186 };
  }, [computed]);

  const filtered = useMemo(() => {
    return computed.filter((c) => {
      if (c.category !== activeCat) return false;
      if (keyword && !c.name.includes(keyword.trim()) && !c.code.includes(keyword.trim())) return false;
      if (catFilter && c.category !== catFilter) return false;
      if (statusFilter && c.status !== statusFilter) return false;
      return true;
    });
  }, [computed, activeCat, keyword, catFilter, statusFilter]);

  const columns: ColumnsType<ComputedItem> = [
    { title: '物料编码', dataIndex: 'code', key: 'code', width: 110, fixed: 'left' },
    { title: '物料名称', dataIndex: 'name', key: 'name', width: 160, render: (v: string) => <Text strong>{v}</Text> },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 90,
      render: (v: Category) => <Tag color={CATEGORY_COLOR[v]}>{v}</Tag>,
    },
    { title: '批次号', dataIndex: 'batch', key: 'batch', width: 120 },
    { title: '库位', dataIndex: 'location', key: 'location', width: 110 },
    {
      title: '当前库存',
      dataIndex: 'qty',
      key: 'qty',
      width: 120,
      align: 'right',
      render: (v: number, r) => (
        <Text>
          {v.toLocaleString()} {r.unit}
        </Text>
      ),
    },
    {
      title: '安全库存',
      dataIndex: 'safeQty',
      key: 'safeQty',
      width: 100,
      align: 'right',
      render: (v: number, r) => (
        <Text type="secondary">
          {v.toLocaleString()} {r.unit}
        </Text>
      ),
    },
    { title: '生产日期', dataIndex: 'produceDate', key: 'produceDate', width: 110 },
    {
      title: '到期日期',
      dataIndex: 'expireDate',
      key: 'expireDate',
      width: 110,
      render: (v: string) => dayjs(v).format('YYYY-MM-DD'),
    },
    {
      title: '剩余保质期',
      dataIndex: 'remainDays',
      key: 'remainDays',
      width: 110,
      align: 'right',
      sorter: (a, b) => a.remainDays - b.remainDays,
      render: (v: number) => {
        const color = v <= 0 ? '#cf1322' : v <= 15 ? '#d46b08' : '#389e0d';
        return <Text style={{ color }}>{v <= 0 ? '已过期' : `${v} 天`}</Text>;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      filters: STATUS_OPTIONS.map((s) => ({ text: s, value: s })),
      onFilter: (value, record) => record.status === value,
      render: (v: StatusKey) => <Tag color={STATUS_COLOR[v]}>{v}</Tag>,
    },
    {
      title: '操作',
      key: 'action',
      width: 140,
      fixed: 'right',
      render: (_: unknown, r) => (
        <Space size="small">
          <Button type="link" size="small" onClick={() => openIo('入库', r)}>
            入库
          </Button>
          <Button type="link" size="small" onClick={() => openIo('出库', r)}>
            出库
          </Button>
        </Space>
      ),
    },
  ];

  function openIo(type: '入库' | '出库', record?: ComputedItem) {
    setIoType(type);
    form.resetFields();
    if (record) {
      form.setFieldsValue({
        code: record.code,
        name: record.name,
        batch: record.batch,
        location: record.location,
      });
    }
    setIoOpen(true);
  }

  function handleIoSubmit() {
    form
      .validateFields()
      .then((values) => {
        setIoOpen(false);
        message.success(`${ioType}单已提交：${values.name}（${values.qty} ${values.unit || '件'}）`);
      })
      .catch(() => undefined);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <Title level={3} style={{ marginBottom: 4 }}>
          仓储库存管理
        </Title>
        <Paragraph type="secondary" style={{ marginBottom: 0 }}>
          管理原料、成品、包材三类库存，结合保质期进行临期预警与安全库存监控，保障食品质量与供应连续性。
        </Paragraph>
      </div>

      <Row gutter={16}>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic title="物料种类" value={stats.kinds} prefix={<AppstoreOutlined />} suffix="种" />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="临期预警"
              value={stats.nearExpire}
              valueStyle={{ color: '#d46b08' }}
              prefix={<ClockCircleOutlined />}
              suffix="项"
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="库存预警"
              value={stats.lowStock}
              valueStyle={{ color: '#cf1322' }}
              prefix={<WarningOutlined />}
              suffix="项"
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic title="本月出入库次数" value={stats.ioCount} prefix={<SwapOutlined />} suffix="次" />
          </Card>
        </Col>
      </Row>

      <Card
        styles={{ body: { paddingTop: 16 } }}
        title={
          <Segmented<Category>
            value={activeCat}
            onChange={(v) => setActiveCat(v)}
            options={['原料库', '成品库', '包材库']}
          />
        }
        extra={
          <Space wrap>
            <Input.Search
              allowClear
              placeholder="搜索物料名称/编码"
              style={{ width: 200 }}
              onChange={(e) => setKeyword(e.target.value)}
              onSearch={(v) => setKeyword(v)}
            />
            <Select
              allowClear
              placeholder="分类筛选"
              style={{ width: 130 }}
              value={catFilter}
              onChange={(v) => setCatFilter(v)}
              options={[
                { label: '原料库', value: '原料库' },
                { label: '成品库', value: '成品库' },
                { label: '包材库', value: '包材库' },
              ]}
            />
            <Select
              allowClear
              placeholder="状态筛选"
              style={{ width: 130 }}
              value={statusFilter}
              onChange={(v) => setStatusFilter(v)}
              options={STATUS_OPTIONS.map((s) => ({ label: s, value: s }))}
            />
            <Button type="primary" icon={<ImportOutlined />} onClick={() => openIo('入库')}>
              入库
            </Button>
            <Button icon={<ExportOutlined />} onClick={() => openIo('出库')}>
              出库
            </Button>
          </Space>
        }
      >
        <Table<ComputedItem>
          rowKey="code"
          columns={columns}
          dataSource={filtered}
          size="middle"
          scroll={{ x: 1500 }}
          pagination={{ pageSize: 8, showTotal: (t) => `共 ${t} 条` }}
        />
      </Card>

      <Modal
        open={ioOpen}
        title={
          <Space>
            {ioType === '入库' ? <ImportOutlined /> : <ExportOutlined />}
            {ioType === '入库' ? '物料入库登记' : '物料出库登记'}
          </Space>
        }
        okText="提交"
        cancelText="取消"
        onOk={handleIoSubmit}
        onCancel={() => setIoOpen(false)}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" style={{ marginTop: 12 }}>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="code" label="物料编码" rules={[{ required: true, message: '请输入物料编码' }]}>
                <Input placeholder="如 RM-1001" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="name" label="物料名称" rules={[{ required: true, message: '请输入物料名称' }]}>
                <Input placeholder="如 冷鲜鸡胸肉" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="batch" label="批次号" rules={[{ required: true, message: '请输入批次号' }]}>
                <Input placeholder="如 B260601-A" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="location" label="库位" rules={[{ required: true, message: '请输入库位' }]}>
                <Input placeholder="如 A-冷库-01" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="qty" label={`${ioType}数量`} rules={[{ required: true, message: '请输入数量' }]}>
                <InputNumber min={1} style={{ width: '100%' }} placeholder="数量" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="unit" label="单位" initialValue="kg">
                <Select
                  options={[
                    { label: 'kg', value: 'kg' },
                    { label: '袋', value: '袋' },
                    { label: '箱', value: '箱' },
                    { label: '只', value: '只' },
                    { label: '个', value: '个' },
                    { label: '瓶', value: '瓶' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
          {ioType === '入库' ? (
            <Row gutter={12}>
              <Col span={12}>
                <Form.Item name="produceDate" label="生产日期">
                  <DatePicker style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="expireDate" label="到期日期">
                  <DatePicker style={{ width: '100%' }} />
                </Form.Item>
              </Col>
            </Row>
          ) : (
            <Form.Item name="reason" label="出库去向">
              <Input prefix={<AlertOutlined />} placeholder="如 投产领用 / 销售出库 / 报损" />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
}
