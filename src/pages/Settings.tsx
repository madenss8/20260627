import { useState } from 'react';
import {
  App,
  Button,
  Card,
  Checkbox,
  Form,
  Input,
  InputNumber,
  Select,
  Slider,
  Space,
  Switch,
  Table,
  Tabs,
  Tag,
  Typography,
  Upload,
} from 'antd';
import {
  BellOutlined,
  PlusOutlined,
  SaveOutlined,
  SettingOutlined,
  TeamOutlined,
  ToolOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;

type UserStatus = 'active' | 'disabled';

interface SysUser {
  key: string;
  username: string;
  name: string;
  role: string;
  roleColor: string;
  dept: string;
  status: UserStatus;
}

const mockUsers: SysUser[] = [
  { key: 'u1', username: 'admin', name: '张建国', role: '系统管理员', roleColor: 'red', dept: '信息部', status: 'active' },
  { key: 'u2', username: 'qc_li', name: '李秀英', role: '质检主管', roleColor: 'green', dept: '质量管理部', status: 'active' },
  { key: 'u3', username: 'prod_wang', name: '王伟', role: '生产主管', roleColor: 'blue', dept: '生产一车间', status: 'active' },
  { key: 'u4', username: 'wh_zhao', name: '赵丽', role: '仓储管理员', roleColor: 'cyan', dept: '仓储物流部', status: 'active' },
  { key: 'u5', username: 'op_chen', name: '陈强', role: '操作工', roleColor: 'default', dept: '生产二车间', status: 'active' },
  { key: 'u6', username: 'buy_sun', name: '孙明', role: '采购员', roleColor: 'orange', dept: '采购部', status: 'disabled' },
  { key: 'u7', username: 'sales_zhou', name: '周婷', role: '销售专员', roleColor: 'purple', dept: '销售部', status: 'active' },
  { key: 'u8', username: 'qc_wu', name: '吴磊', role: '化验员', roleColor: 'green', dept: '中心化验室', status: 'disabled' },
];

const receiverOptions = [
  { label: '张建国（信息部）', value: 'zjg' },
  { label: '李秀英（质量管理部）', value: 'lxy' },
  { label: '王伟（生产一车间）', value: 'ww' },
  { label: '赵丽（仓储物流部）', value: 'zl' },
  { label: '吴磊（中心化验室）', value: 'wl' },
];

export default function Settings() {
  const { message } = App.useApp();
  const [qcThreshold, setQcThreshold] = useState<number>(98);

  const onSave = () => message.success('配置已保存');

  const userColumns: ColumnsType<SysUser> = [
    { title: '用户名', dataIndex: 'username', key: 'username', width: 130 },
    { title: '姓名', dataIndex: 'name', key: 'name', width: 100 },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      width: 130,
      render: (_, r) => <Tag color={r.roleColor}>{r.role}</Tag>,
    },
    { title: '所属部门', dataIndex: 'dept', key: 'dept', width: 150 },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (s: UserStatus) =>
        s === 'active' ? <Tag color="green">启用</Tag> : <Tag color="default">停用</Tag>,
    },
    {
      title: '操作',
      key: 'action',
      width: 160,
      render: (_, r) => (
        <Space size="small">
          <Button type="link" size="small" onClick={() => message.info(`编辑用户：${r.name}`)}>
            编辑
          </Button>
          <Button type="link" size="small" onClick={() => message.info(`重置「${r.name}」密码`)}>
            重置密码
          </Button>
          <Button
            type="link"
            size="small"
            danger={r.status === 'active'}
            onClick={() => message.success(`已${r.status === 'active' ? '停用' : '启用'}用户：${r.name}`)}
          >
            {r.status === 'active' ? '停用' : '启用'}
          </Button>
        </Space>
      ),
    },
  ];

  const saveBar = (
    <div style={{ marginTop: 8 }}>
      <Button type="primary" icon={<SaveOutlined />} onClick={onSave}>
        保存
      </Button>
    </div>
  );

  const basicTab = (
    <Form layout="vertical" style={{ maxWidth: 640 }}>
      <Form.Item label="企业名称" initialValue="鲜丰食品加工有限公司" name="company">
        <Input placeholder="请输入企业名称" />
      </Form.Item>
      <Form.Item label="平台 LOGO">
        <Upload listType="picture-card" maxCount={1} beforeUpload={() => false}>
          <div>
            <UploadOutlined />
            <div style={{ marginTop: 8 }}>上传</div>
          </div>
        </Upload>
      </Form.Item>
      <Space size={16} wrap>
        <Form.Item label="默认语言" name="lang" initialValue="zh" style={{ minWidth: 200 }}>
          <Select
            options={[
              { label: '简体中文', value: 'zh' },
              { label: 'English', value: 'en' },
            ]}
          />
        </Form.Item>
        <Form.Item label="时区" name="tz" initialValue="utc8" style={{ minWidth: 240 }}>
          <Select
            options={[
              { label: '(UTC+08:00) 北京', value: 'utc8' },
              { label: '(UTC+00:00) 协调世界时', value: 'utc0' },
              { label: '(UTC+09:00) 东京', value: 'utc9' },
            ]}
          />
        </Form.Item>
        <Form.Item label="默认计量单位" name="unit" initialValue="kg" style={{ minWidth: 160 }}>
          <Select
            options={[
              { label: '千克 (kg)', value: 'kg' },
              { label: '吨 (t)', value: 't' },
            ]}
          />
        </Form.Item>
      </Space>
      {saveBar}
    </Form>
  );

  const prodTab = (
    <Form layout="vertical" style={{ maxWidth: 640 }}>
      <Form.Item label="质检合格率阈值（%）">
        <Space size={16} align="center" style={{ width: '100%' }}>
          <Slider
            style={{ flex: 1, minWidth: 260 }}
            min={80}
            max={100}
            value={qcThreshold}
            onChange={(v) => setQcThreshold(v as number)}
          />
          <InputNumber
            min={80}
            max={100}
            value={qcThreshold}
            onChange={(v) => setQcThreshold((v as number) ?? 98)}
            addonAfter="%"
          />
        </Space>
      </Form.Item>
      <Form.Item label="批次自动编号前缀" name="batchPrefix" initialValue="PC">
        <Input placeholder="如 PC，将生成 PC20260627001" addonAfter="+ 日期流水号" />
      </Form.Item>
      <Form.Item label="启用批次追溯" name="trace" valuePropName="checked" initialValue>
        <Switch checkedChildren="开" unCheckedChildren="关" />
      </Form.Item>
      <Form.Item label="保质期临期预警天数" name="expireDays" initialValue={15}>
        <InputNumber min={1} max={180} addonAfter="天" />
      </Form.Item>
      <Form.Item label="默认班次" name="shift" initialValue="day" style={{ maxWidth: 240 }}>
        <Select
          options={[
            { label: '白班（08:00-16:00）', value: 'day' },
            { label: '中班（16:00-24:00）', value: 'mid' },
            { label: '夜班（00:00-08:00）', value: 'night' },
          ]}
        />
      </Form.Item>
      {saveBar}
    </Form>
  );

  const notifyTab = (
    <Form layout="vertical" style={{ maxWidth: 640 }}>
      <Form.Item label="库存预警通知" name="stockAlert" valuePropName="checked" initialValue>
        <Switch checkedChildren="开" unCheckedChildren="关" />
      </Form.Item>
      <Form.Item label="质检不合格通知" name="qcAlert" valuePropName="checked" initialValue>
        <Switch checkedChildren="开" unCheckedChildren="关" />
      </Form.Item>
      <Form.Item label="设备点检提醒" name="deviceAlert" valuePropName="checked" initialValue={false}>
        <Switch checkedChildren="开" unCheckedChildren="关" />
      </Form.Item>
      <Form.Item label="通知方式" name="channels" initialValue={['site', 'email']}>
        <Checkbox.Group
          options={[
            { label: '站内消息', value: 'site' },
            { label: '邮件', value: 'email' },
            { label: '短信', value: 'sms' },
          ]}
        />
      </Form.Item>
      <Form.Item label="告警接收人" name="receivers" initialValue={['zjg', 'lxy']}>
        <Select mode="multiple" placeholder="选择接收告警的人员" options={receiverOptions} allowClear />
      </Form.Item>
      {saveBar}
    </Form>
  );

  const userTab = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text type="secondary">共 {mockUsers.length} 名用户，可在此维护角色与权限</Text>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => message.info('打开新增用户表单')}>
          新增用户
        </Button>
      </div>
      <Table<SysUser>
        rowKey="key"
        columns={userColumns}
        dataSource={mockUsers}
        size="middle"
        pagination={false}
      />
    </div>
  );

  const items = [
    { key: 'basic', label: '基础设置', icon: <SettingOutlined />, children: basicTab },
    { key: 'prod', label: '生产参数', icon: <ToolOutlined />, children: prodTab },
    { key: 'notify', label: '通知与告警', icon: <BellOutlined />, children: notifyTab },
    { key: 'user', label: '用户与权限', icon: <TeamOutlined />, children: userTab },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <Title level={3} style={{ marginBottom: 4 }}>
          系统配置
        </Title>
        <Text type="secondary">维护平台基础信息、生产参数、通知告警策略及用户权限</Text>
      </div>
      <Card>
        <Tabs defaultActiveKey="basic" items={items} />
      </Card>
    </div>
  );
}
