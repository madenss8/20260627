import { useMemo, useState } from 'react';
import {
  App,
  Badge,
  Button,
  Card,
  Checkbox,
  Col,
  Form,
  Input,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Statistic,
  Switch,
  Table,
  Tabs,
  Tag,
  Typography,
} from 'antd';
import {
  CheckCircleOutlined,
  PlusOutlined,
  SafetyCertificateOutlined,
  StopOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title, Paragraph, Text } = Typography;

/** 系统功能模块（与左侧菜单对应），作为可分配的权限项 */
const PERMISSIONS: { key: string; label: string }[] = [
  { key: 'dashboard', label: '控制台总览' },
  { key: 'production', label: '生产批次管理' },
  { key: 'quality', label: '质量安全检测' },
  { key: 'warehouse', label: '仓储库存管理' },
  { key: 'permission', label: '权限管理' },
  { key: 'settings', label: '系统配置' },
];

const PERMISSION_LABEL: Record<string, string> = Object.fromEntries(
  PERMISSIONS.map((p) => [p.key, p.label]),
);
const ALL_PERMISSION_KEYS = PERMISSIONS.map((p) => p.key);

interface Role {
  code: string;
  name: string;
  description: string;
  permissions: string[];
  builtin: boolean;
}

interface UserItem {
  username: string;
  displayName: string;
  roleCode: string;
  department: string;
  phone: string;
  enabled: boolean;
  lastLogin: string;
}

const MOCK_ROLES: Role[] = [
  {
    code: 'super_admin',
    name: '超级管理员',
    description: '拥有全部模块的访问与管理权限',
    permissions: [...ALL_PERMISSION_KEYS],
    builtin: true,
  },
  {
    code: 'prod_manager',
    name: '生产运营管理员',
    description: '负责生产批次与仓储库存的日常运营管理',
    permissions: ['dashboard', 'production', 'warehouse'],
    builtin: true,
  },
  {
    code: 'qa_inspector',
    name: '质量检验员',
    description: '负责质量安全检测相关的录入与审核',
    permissions: ['dashboard', 'quality'],
    builtin: false,
  },
  {
    code: 'warehouse_keeper',
    name: '仓储管理员',
    description: '负责原料、成品、包材的出入库管理',
    permissions: ['dashboard', 'warehouse'],
    builtin: false,
  },
  {
    code: 'auditor',
    name: '审计观察员',
    description: '只读查看各模块数据，用于合规审计',
    permissions: ['dashboard', 'production', 'quality', 'warehouse'],
    builtin: false,
  },
];

const MOCK_USERS: UserItem[] = [
  { username: 'admin', displayName: '系统管理员', roleCode: 'super_admin', department: '信息技术部', phone: '138****0001', enabled: true, lastLogin: '2026-06-27 08:42' },
  { username: 'zhangwei', displayName: '张伟', roleCode: 'prod_manager', department: '生产运营部', phone: '139****2210', enabled: true, lastLogin: '2026-06-27 07:55' },
  { username: 'liyan', displayName: '李艳', roleCode: 'qa_inspector', department: '质量管理部', phone: '137****6688', enabled: true, lastLogin: '2026-06-26 18:20' },
  { username: 'wangqiang', displayName: '王强', roleCode: 'warehouse_keeper', department: '仓储物流部', phone: '135****9032', enabled: true, lastLogin: '2026-06-27 06:30' },
  { username: 'chenmin', displayName: '陈敏', roleCode: 'qa_inspector', department: '质量管理部', phone: '136****1145', enabled: false, lastLogin: '2026-05-30 16:08' },
  { username: 'zhaolei', displayName: '赵雷', roleCode: 'auditor', department: '审计合规部', phone: '188****7720', enabled: true, lastLogin: '2026-06-25 09:14' },
  { username: 'sunli', displayName: '孙丽', roleCode: 'prod_manager', department: '生产运营部', phone: '150****3360', enabled: true, lastLogin: '2026-06-27 08:01' },
  { username: 'zhouhao', displayName: '周浩', roleCode: 'warehouse_keeper', department: '仓储物流部', phone: '159****4471', enabled: false, lastLogin: '2026-06-20 11:46' },
];

export default function Permission() {
  const { message } = App.useApp();

  const [roles, setRoles] = useState<Role[]>(MOCK_ROLES);
  const [users, setUsers] = useState<UserItem[]>(MOCK_USERS);
  const [keyword, setKeyword] = useState('');
  const [roleFilter, setRoleFilter] = useState<string | undefined>(undefined);

  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [userForm] = Form.useForm();

  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [roleForm] = Form.useForm();

  const roleName = (code: string) => roles.find((r) => r.code === code)?.name ?? code;
  const roleOptions = roles.map((r) => ({ label: r.name, value: r.code }));

  const stats = useMemo(() => {
    const total = users.length;
    const enabled = users.filter((u) => u.enabled).length;
    return { total, enabled, disabled: total - enabled, roleCount: roles.length };
  }, [users, roles]);

  const filteredUsers = useMemo(() => {
    const kw = keyword.trim();
    return users.filter((u) => {
      if (kw && !u.username.includes(kw) && !u.displayName.includes(kw)) return false;
      if (roleFilter && u.roleCode !== roleFilter) return false;
      return true;
    });
  }, [users, keyword, roleFilter]);

  /* ---------------- 用户管理 ---------------- */

  function openUserModal(record?: UserItem) {
    setEditingUser(record ?? null);
    userForm.resetFields();
    if (record) {
      userForm.setFieldsValue(record);
    } else {
      userForm.setFieldsValue({ enabled: true });
    }
    setUserModalOpen(true);
  }

  function handleUserSubmit() {
    userForm
      .validateFields()
      .then((values: Omit<UserItem, 'lastLogin'>) => {
        if (editingUser) {
          setUsers((prev) =>
            prev.map((u) => (u.username === editingUser.username ? { ...u, ...values } : u)),
          );
          message.success(`用户「${values.displayName}」已更新`);
        } else {
          if (users.some((u) => u.username === values.username)) {
            message.error('登录账号已存在');
            return;
          }
          setUsers((prev) => [
            ...prev,
            { ...values, lastLogin: '—' },
          ]);
          message.success(`用户「${values.displayName}」已创建`);
        }
        setUserModalOpen(false);
      })
      .catch(() => undefined);
  }

  function toggleUser(record: UserItem) {
    setUsers((prev) =>
      prev.map((u) => (u.username === record.username ? { ...u, enabled: !u.enabled } : u)),
    );
    message.success(`已${record.enabled ? '停用' : '启用'}用户「${record.displayName}」`);
  }

  function deleteUser(record: UserItem) {
    setUsers((prev) => prev.filter((u) => u.username !== record.username));
    message.success(`已删除用户「${record.displayName}」`);
  }

  const userColumns: ColumnsType<UserItem> = [
    { title: '登录账号', dataIndex: 'username', key: 'username', width: 120 },
    {
      title: '姓名',
      dataIndex: 'displayName',
      key: 'displayName',
      width: 110,
      render: (v: string) => <Text strong>{v}</Text>,
    },
    {
      title: '所属角色',
      dataIndex: 'roleCode',
      key: 'roleCode',
      width: 140,
      render: (code: string) => <Tag color="green">{roleName(code)}</Tag>,
    },
    { title: '所属部门', dataIndex: 'department', key: 'department', width: 130 },
    { title: '联系电话', dataIndex: 'phone', key: 'phone', width: 130 },
    {
      title: '状态',
      dataIndex: 'enabled',
      key: 'enabled',
      width: 90,
      render: (v: boolean) =>
        v ? <Badge status="success" text="启用" /> : <Badge status="default" text="停用" />,
    },
    { title: '最近登录', dataIndex: 'lastLogin', key: 'lastLogin', width: 150 },
    {
      title: '操作',
      key: 'action',
      width: 190,
      fixed: 'right',
      render: (_: unknown, r) => (
        <Space size="small">
          <Button type="link" size="small" onClick={() => openUserModal(r)}>
            编辑
          </Button>
          <Button type="link" size="small" onClick={() => toggleUser(r)}>
            {r.enabled ? '停用' : '启用'}
          </Button>
          <Popconfirm
            title="确认删除该用户？"
            okText="删除"
            cancelText="取消"
            okButtonProps={{ danger: true }}
            disabled={r.username === 'admin'}
            onConfirm={() => deleteUser(r)}
          >
            <Button type="link" size="small" danger disabled={r.username === 'admin'}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  /* ---------------- 角色管理 ---------------- */

  function openRoleModal(record?: Role) {
    setEditingRole(record ?? null);
    roleForm.resetFields();
    if (record) {
      roleForm.setFieldsValue(record);
    } else {
      roleForm.setFieldsValue({ permissions: ['dashboard'] });
    }
    setRoleModalOpen(true);
  }

  function handleRoleSubmit() {
    roleForm
      .validateFields()
      .then((values: Omit<Role, 'builtin'>) => {
        if (editingRole) {
          setRoles((prev) =>
            prev.map((r) => (r.code === editingRole.code ? { ...r, ...values } : r)),
          );
          message.success(`角色「${values.name}」已更新`);
        } else {
          if (roles.some((r) => r.code === values.code)) {
            message.error('角色编码已存在');
            return;
          }
          setRoles((prev) => [...prev, { ...values, builtin: false }]);
          message.success(`角色「${values.name}」已创建`);
        }
        setRoleModalOpen(false);
      })
      .catch(() => undefined);
  }

  function deleteRole(record: Role) {
    if (users.some((u) => u.roleCode === record.code)) {
      message.error('该角色下仍有用户，无法删除');
      return;
    }
    setRoles((prev) => prev.filter((r) => r.code !== record.code));
    message.success(`已删除角色「${record.name}」`);
  }

  const roleColumns: ColumnsType<Role> = [
    {
      title: '角色名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
      render: (v: string, r) => (
        <Space>
          <Text strong>{v}</Text>
          {r.builtin && <Tag color="blue">内置</Tag>}
        </Space>
      ),
    },
    { title: '角色编码', dataIndex: 'code', key: 'code', width: 150 },
    { title: '描述', dataIndex: 'description', key: 'description' },
    {
      title: '用户数',
      key: 'userCount',
      width: 90,
      align: 'right',
      render: (_: unknown, r) => users.filter((u) => u.roleCode === r.code).length,
    },
    {
      title: '功能权限',
      dataIndex: 'permissions',
      key: 'permissions',
      width: 280,
      render: (keys: string[]) =>
        keys.length === ALL_PERMISSION_KEYS.length ? (
          <Tag color="gold">全部权限</Tag>
        ) : (
          <Space size={[4, 4]} wrap>
            {keys.map((k) => (
              <Tag key={k}>{PERMISSION_LABEL[k] ?? k}</Tag>
            ))}
          </Space>
        ),
    },
    {
      title: '操作',
      key: 'action',
      width: 140,
      fixed: 'right',
      render: (_: unknown, r) => (
        <Space size="small">
          <Button type="link" size="small" onClick={() => openRoleModal(r)}>
            编辑
          </Button>
          <Popconfirm
            title="确认删除该角色？"
            okText="删除"
            cancelText="取消"
            okButtonProps={{ danger: true }}
            disabled={r.builtin}
            onConfirm={() => deleteRole(r)}
          >
            <Button type="link" size="small" danger disabled={r.builtin}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <Title level={3} style={{ marginBottom: 4 }}>
          权限管理
        </Title>
        <Paragraph type="secondary" style={{ marginBottom: 0 }}>
          统一管理系统用户与角色，按角色分配功能模块访问权限，实现基于角色的访问控制（RBAC），保障系统操作安全合规。
        </Paragraph>
      </div>

      <Row gutter={16}>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic title="用户总数" value={stats.total} prefix={<TeamOutlined />} suffix="人" />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="启用用户"
              value={stats.enabled}
              valueStyle={{ color: '#389e0d' }}
              prefix={<CheckCircleOutlined />}
              suffix="人"
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="停用用户"
              value={stats.disabled}
              valueStyle={{ color: '#cf1322' }}
              prefix={<StopOutlined />}
              suffix="人"
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="角色数量"
              value={stats.roleCount}
              prefix={<SafetyCertificateOutlined />}
              suffix="个"
            />
          </Card>
        </Col>
      </Row>

      <Card styles={{ body: { paddingTop: 8 } }}>
        <Tabs
          defaultActiveKey="users"
          items={[
            {
              key: 'users',
              label: (
                <span>
                  <UserOutlined /> 用户管理
                </span>
              ),
              children: (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <Space wrap style={{ justifyContent: 'space-between', width: '100%' }}>
                    <Space wrap>
                      <Input.Search
                        allowClear
                        placeholder="搜索账号 / 姓名"
                        style={{ width: 200 }}
                        onChange={(e) => setKeyword(e.target.value)}
                        onSearch={(v) => setKeyword(v)}
                      />
                      <Select
                        allowClear
                        placeholder="按角色筛选"
                        style={{ width: 160 }}
                        value={roleFilter}
                        onChange={(v) => setRoleFilter(v)}
                        options={roleOptions}
                      />
                    </Space>
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => openUserModal()}>
                      新增用户
                    </Button>
                  </Space>
                  <Table<UserItem>
                    rowKey="username"
                    columns={userColumns}
                    dataSource={filteredUsers}
                    size="middle"
                    scroll={{ x: 1100 }}
                    pagination={{ pageSize: 8, showTotal: (t) => `共 ${t} 人` }}
                  />
                </div>
              ),
            },
            {
              key: 'roles',
              label: (
                <span>
                  <SafetyCertificateOutlined /> 角色管理
                </span>
              ),
              children: (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ textAlign: 'right' }}>
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => openRoleModal()}>
                      新增角色
                    </Button>
                  </div>
                  <Table<Role>
                    rowKey="code"
                    columns={roleColumns}
                    dataSource={roles}
                    size="middle"
                    scroll={{ x: 1000 }}
                    pagination={false}
                  />
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* 用户新增 / 编辑 */}
      <Modal
        open={userModalOpen}
        title={
          <Space>
            <UserOutlined />
            {editingUser ? '编辑用户' : '新增用户'}
          </Space>
        }
        okText="提交"
        cancelText="取消"
        onOk={handleUserSubmit}
        onCancel={() => setUserModalOpen(false)}
        destroyOnHidden
      >
        <Form form={userForm} layout="vertical" style={{ marginTop: 12 }}>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item
                name="username"
                label="登录账号"
                rules={[{ required: true, message: '请输入登录账号' }]}
              >
                <Input placeholder="如 zhangwei" disabled={!!editingUser} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="displayName"
                label="姓名"
                rules={[{ required: true, message: '请输入姓名' }]}
              >
                <Input placeholder="如 张伟" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item
                name="roleCode"
                label="所属角色"
                rules={[{ required: true, message: '请选择角色' }]}
              >
                <Select placeholder="请选择角色" options={roleOptions} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="department"
                label="所属部门"
                rules={[{ required: true, message: '请输入部门' }]}
              >
                <Input placeholder="如 生产运营部" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item
                name="phone"
                label="联系电话"
                rules={[{ required: true, message: '请输入联系电话' }]}
              >
                <Input placeholder="如 139****2210" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="enabled" label="账号状态" valuePropName="checked">
                <Switch checkedChildren="启用" unCheckedChildren="停用" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* 角色新增 / 编辑 */}
      <Modal
        open={roleModalOpen}
        title={
          <Space>
            <SafetyCertificateOutlined />
            {editingRole ? '编辑角色' : '新增角色'}
          </Space>
        }
        okText="提交"
        cancelText="取消"
        onOk={handleRoleSubmit}
        onCancel={() => setRoleModalOpen(false)}
        destroyOnHidden
      >
        <Form form={roleForm} layout="vertical" style={{ marginTop: 12 }}>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="角色名称"
                rules={[{ required: true, message: '请输入角色名称' }]}
              >
                <Input placeholder="如 质量检验员" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="code"
                label="角色编码"
                rules={[{ required: true, message: '请输入角色编码' }]}
              >
                <Input placeholder="如 qa_inspector" disabled={!!editingRole} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="description" label="角色描述">
            <Input.TextArea rows={2} placeholder="简要描述该角色的职责范围" />
          </Form.Item>
          <Form.Item
            name="permissions"
            label="功能权限"
            rules={[{ required: true, message: '请至少选择一项权限' }]}
          >
            <Checkbox.Group style={{ width: '100%' }}>
              <Row gutter={[8, 8]}>
                {PERMISSIONS.map((p) => (
                  <Col span={12} key={p.key}>
                    <Checkbox value={p.key}>{p.label}</Checkbox>
                  </Col>
                ))}
              </Row>
            </Checkbox.Group>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
