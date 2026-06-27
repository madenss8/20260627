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
  Progress,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
} from 'antd';
import {
  AlertOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  PlusOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { Title, Paragraph, Text } = Typography;

type BatchStatus = '待排产' | '生产中' | '已完工' | '已暂停' | '异常';

interface BatchRow {
  id: string;
  code: string;
  product: string;
  spec: string;
  line: string;
  planQty: number;
  doneQty: number;
  owner: string;
  planFinish: string; // ISO date string
  status: BatchStatus;
}

const STATUS_OPTIONS: BatchStatus[] = ['待排产', '生产中', '已完工', '已暂停', '异常'];

const LINE_OPTIONS = [
  '一号生鲜线',
  '二号杀菌线',
  '三号速冻线',
  '四号烘焙线',
  '五号包装线',
];

const statusColor: Record<BatchStatus, string> = {
  待排产: 'default',
  生产中: 'processing',
  已完工: 'success',
  已暂停: 'warning',
  异常: 'error',
};

const INITIAL_DATA: BatchRow[] = [
  { id: 'b1', code: 'PB-20260627-001', product: '鲜切沙拉', spec: '200g/盒', line: '一号生鲜线', planQty: 8000, doneQty: 5200, owner: '张伟', planFinish: '2026-06-27', status: '生产中' },
  { id: 'b2', code: 'PB-20260627-002', product: '巴氏杀菌乳', spec: '1L/瓶', line: '二号杀菌线', planQty: 12000, doneQty: 12000, owner: '李娜', planFinish: '2026-06-27', status: '已完工' },
  { id: 'b3', code: 'PB-20260627-003', product: '速冻水饺', spec: '500g/袋', line: '三号速冻线', planQty: 15000, doneQty: 6400, owner: '王强', planFinish: '2026-06-28', status: '生产中' },
  { id: 'b4', code: 'PB-20260627-004', product: '全麦吐司', spec: '400g/条', line: '四号烘焙线', planQty: 5000, doneQty: 0, owner: '赵敏', planFinish: '2026-06-29', status: '待排产' },
  { id: 'b5', code: 'PB-20260626-018', product: '酸奶（原味）', spec: '150g×4杯', line: '二号杀菌线', planQty: 9000, doneQty: 3100, owner: '陈刚', planFinish: '2026-06-28', status: '已暂停' },
  { id: 'b6', code: 'PB-20260626-015', product: '速冻汤圆', spec: '450g/袋', line: '三号速冻线', planQty: 11000, doneQty: 9800, owner: '孙丽', planFinish: '2026-06-27', status: '生产中' },
  { id: 'b7', code: 'PB-20260626-009', product: '鲜榨橙汁', spec: '330ml/瓶', line: '一号生鲜线', planQty: 7000, doneQty: 2400, owner: '周杰', planFinish: '2026-06-30', status: '异常' },
  { id: 'b8', code: 'PB-20260625-022', product: '低脂酸奶', spec: '200g/杯', line: '二号杀菌线', planQty: 8500, doneQty: 8500, owner: '吴静', planFinish: '2026-06-26', status: '已完工' },
  { id: 'b9', code: 'PB-20260627-005', product: '手工水饺（韭菜）', spec: '600g/袋', line: '三号速冻线', planQty: 10000, doneQty: 0, owner: '郑浩', planFinish: '2026-06-30', status: '待排产' },
  { id: 'b10', code: 'PB-20260626-011', product: '丹麦牛角包', spec: '80g/个', line: '四号烘焙线', planQty: 6000, doneQty: 4500, owner: '冯雪', planFinish: '2026-06-28', status: '生产中' },
  { id: 'b11', code: 'PB-20260625-019', product: '即食鸡胸肉', spec: '100g/袋', line: '五号包装线', planQty: 13000, doneQty: 7200, owner: '韩磊', planFinish: '2026-06-29', status: '生产中' },
  { id: 'b12', code: 'PB-20260625-013', product: '蓝莓果酱', spec: '230g/瓶', line: '五号包装线', planQty: 4000, doneQty: 1200, owner: '杨帆', planFinish: '2026-07-01', status: '已暂停' },
  { id: 'b13', code: 'PB-20260624-007', product: '鲜切水果杯', spec: '250g/杯', line: '一号生鲜线', planQty: 9500, doneQty: 9500, owner: '许晴', planFinish: '2026-06-25', status: '已完工' },
  { id: 'b14', code: 'PB-20260627-006', product: '速冻披萨', spec: '350g/盒', line: '三号速冻线', planQty: 7500, doneQty: 0, owner: '邓超', planFinish: '2026-07-02', status: '待排产' },
  { id: 'b15', code: 'PB-20260626-016', product: '调味坚果', spec: '120g/罐', line: '五号包装线', planQty: 6800, doneQty: 5100, owner: '曾敏', planFinish: '2026-06-28', status: '异常' },
];

interface NewBatchForm {
  product: string;
  spec: string;
  line: string;
  planQty: number;
  owner: string;
  planFinish: dayjs.Dayjs;
}

export default function ProductionBatch() {
  const { message } = App.useApp();
  const [data, setData] = useState<BatchRow[]>(INITIAL_DATA);
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<BatchStatus | undefined>(undefined);
  const [lineFilter, setLineFilter] = useState<string | undefined>(undefined);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm<NewBatchForm>();

  const stats = useMemo(() => {
    const producing = data.filter((d) => d.status === '生产中').length;
    const finishedToday = data.filter(
      (d) => d.status === '已完工' && d.planFinish === dayjs().format('YYYY-MM-DD'),
    ).length;
    const waiting = data.filter((d) => d.status === '待排产').length;
    const abnormal = data.filter((d) => d.status === '异常').length;
    return { producing, finishedToday, waiting, abnormal };
  }, [data]);

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return data.filter((d) => {
      const matchKw =
        !kw ||
        d.code.toLowerCase().includes(kw) ||
        d.product.toLowerCase().includes(kw);
      const matchStatus = !statusFilter || d.status === statusFilter;
      const matchLine = !lineFilter || d.line === lineFilter;
      return matchKw && matchStatus && matchLine;
    });
  }, [data, keyword, statusFilter, lineFilter]);

  const columns: ColumnsType<BatchRow> = [
    { title: '批次号', dataIndex: 'code', key: 'code', width: 160, fixed: 'left' },
    { title: '产品名称', dataIndex: 'product', key: 'product', width: 150 },
    { title: '规格', dataIndex: 'spec', key: 'spec', width: 110 },
    { title: '生产线', dataIndex: 'line', key: 'line', width: 120 },
    {
      title: '计划产量',
      dataIndex: 'planQty',
      key: 'planQty',
      width: 100,
      align: 'right',
      render: (v: number) => v.toLocaleString(),
    },
    {
      title: '已完成量',
      dataIndex: 'doneQty',
      key: 'doneQty',
      width: 100,
      align: 'right',
      render: (v: number) => v.toLocaleString(),
    },
    {
      title: '进度',
      key: 'progress',
      width: 160,
      render: (_, r) => {
        const percent = r.planQty > 0 ? Math.round((r.doneQty / r.planQty) * 100) : 0;
        const status =
          r.status === '异常' ? 'exception' : percent >= 100 ? 'success' : 'active';
        return <Progress percent={percent} size="small" status={status} />;
      },
    },
    { title: '负责人', dataIndex: 'owner', key: 'owner', width: 90 },
    {
      title: '计划完成时间',
      dataIndex: 'planFinish',
      key: 'planFinish',
      width: 130,
      render: (v: string) => dayjs(v).format('YYYY年MM月DD日'),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (s: BatchStatus) => <Tag color={statusColor[s]}>{s}</Tag>,
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      fixed: 'right',
      render: (_, r) => (
        <Space size="small">
          <a onClick={() => message.info(`查看批次 ${r.code}`)}>查看</a>
          <a onClick={() => message.info(`编辑批次 ${r.code}`)}>编辑</a>
        </Space>
      ),
    },
  ];

  const handleCreate = () => {
    form
      .validateFields()
      .then((values) => {
        const seq = String(data.length + 1).padStart(3, '0');
        const newRow: BatchRow = {
          id: `b-${Date.now()}`,
          code: `PB-${dayjs().format('YYYYMMDD')}-${seq}`,
          product: values.product,
          spec: values.spec,
          line: values.line,
          planQty: values.planQty,
          doneQty: 0,
          owner: values.owner,
          planFinish: values.planFinish.format('YYYY-MM-DD'),
          status: '待排产',
        };
        setData((prev) => [newRow, ...prev]);
        message.success(`新建批次 ${newRow.code} 成功`);
        setModalOpen(false);
        form.resetFields();
      })
      .catch(() => undefined);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <Title level={3} style={{ marginBottom: 4 }}>
          生产批次管理
        </Title>
        <Paragraph type="secondary" style={{ marginBottom: 0 }}>
          统一管理食品加工生产批次的排产、执行与进度跟踪，实时掌握各产线在产、完工与异常情况。
        </Paragraph>
      </div>

      <Row gutter={16}>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="在产批次"
              value={stats.producing}
              prefix={<SyncOutlined style={{ color: '#2f9e44' }} />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="今日完工"
              value={stats.finishedToday}
              prefix={<CheckCircleOutlined style={{ color: '#1677ff' }} />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="待排产"
              value={stats.waiting}
              prefix={<ClockCircleOutlined style={{ color: '#faad14' }} />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="异常批次"
              value={stats.abnormal}
              valueStyle={{ color: stats.abnormal > 0 ? '#cf1322' : undefined }}
              prefix={<AlertOutlined style={{ color: '#cf1322' }} />}
            />
          </Card>
        </Col>
      </Row>

      <Card>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 16,
          }}
        >
          <Space wrap>
            <Input.Search
              allowClear
              placeholder="搜索批次号 / 产品名称"
              style={{ width: 240 }}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
            <Select
              allowClear
              placeholder="生产状态"
              style={{ width: 140 }}
              value={statusFilter}
              onChange={(v) => setStatusFilter(v)}
              options={STATUS_OPTIONS.map((s) => ({ label: s, value: s }))}
            />
            <Select
              allowClear
              placeholder="生产线"
              style={{ width: 160 }}
              value={lineFilter}
              onChange={(v) => setLineFilter(v)}
              options={LINE_OPTIONS.map((l) => ({ label: l, value: l }))}
            />
          </Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
            新建批次
          </Button>
        </div>

        <Table<BatchRow>
          rowKey="id"
          columns={columns}
          dataSource={filtered}
          scroll={{ x: 1360 }}
          pagination={{ pageSize: 8, showTotal: (t) => `共 ${t} 条批次` }}
        />
      </Card>

      <Modal
        title="新建生产批次"
        open={modalOpen}
        onOk={handleCreate}
        onCancel={() => {
          setModalOpen(false);
          form.resetFields();
        }}
        okText="提交"
        cancelText="取消"
        destroyOnClose
      >
        <Form form={form} layout="vertical" requiredMark="optional" style={{ marginTop: 12 }}>
          <Form.Item
            name="product"
            label="产品名称"
            rules={[{ required: true, message: '请输入产品名称' }]}
          >
            <Input placeholder="如：鲜切沙拉" />
          </Form.Item>
          <Form.Item
            name="spec"
            label="规格"
            rules={[{ required: true, message: '请输入规格' }]}
          >
            <Input placeholder="如：200g/盒" />
          </Form.Item>
          <Form.Item
            name="line"
            label="生产线"
            rules={[{ required: true, message: '请选择生产线' }]}
          >
            <Select
              placeholder="请选择生产线"
              options={LINE_OPTIONS.map((l) => ({ label: l, value: l }))}
            />
          </Form.Item>
          <Form.Item
            name="planQty"
            label="计划产量"
            rules={[{ required: true, message: '请输入计划产量' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入计划产量" />
          </Form.Item>
          <Form.Item
            name="owner"
            label="负责人"
            rules={[{ required: true, message: '请输入负责人' }]}
          >
            <Input placeholder="如：张伟" />
          </Form.Item>
          <Form.Item
            name="planFinish"
            label="计划完成时间"
            rules={[{ required: true, message: '请选择计划完成时间' }]}
          >
            <DatePicker style={{ width: '100%' }} placeholder="请选择日期" />
          </Form.Item>
        </Form>
        <Text type="secondary" style={{ fontSize: 12 }}>
          新建批次默认状态为「待排产」，已完成量为 0。
        </Text>
      </Modal>
    </div>
  );
}
