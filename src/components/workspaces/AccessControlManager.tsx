// ⚠️ Context Warning (Cursor File)
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';

// Access control interfaces
interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
  department: string;
  status: 'active' | 'suspended' | 'pending' | 'expired';
  last_login: string;
  mfa_enabled: boolean;
  ip_restrictions: string[];
  org_id: string;
}

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: Permission[];
  is_system: boolean;
  created_at: string;
  updated_at: string;
  org_id: string;
}

interface Permission {
  id: string;
  name: string;
  description: string;
  resource: string;
  action: 'read' | 'write' | 'delete' | 'admin';
  scope: 'global' | 'department' | 'personal';
  org_id: string;
}

interface SecurityGroup {
  id: string;
  name: string;
  description: string;
  members: string[];
  permissions: string[];
  ip_whitelist: string[];
  created_at: string;
  org_id: string;
}

interface AccessLog {
  id: string;
  user_id: string;
  user_email: string;
  action: string;
  resource: string;
  ip_address: string;
  user_agent: string;
  timestamp: string;
  success: boolean;
  details: string;
  org_id: string;
}

const AccessControlManager: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [securityGroups, setSecurityGroups] = useState<SecurityGroup[]>([]);
  const [accessLogs, setAccessLogs] = useState<AccessLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'users' | 'roles' | 'permissions' | 'groups' | 'logs'>('users');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);

  // Initialize Supabase client
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_URL!
  );

  // Fetch access control data with RLS
  const fetchAccessControlData = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch users
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .order('email', { ascending: true });

      if (usersError) throw usersError;

      // Fetch roles
      const { data: rolesData, error: rolesError } = await supabase
        .from('roles')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .order('name', { ascending: true });

      if (rolesError) throw rolesError;

      // Fetch permissions
      const { data: permissionsData, error: permissionsError } = await supabase
        .from('permissions')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .order('name', { ascending: true });

      if (permissionsError) throw permissionsError;

      // Fetch security groups
      const { data: groupsData, error: groupsError } = await supabase
        .from('security_groups')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .order('name', { ascending: true });

      if (groupsError) throw groupsError;

      // Fetch access logs
      const { data: logsData, error: logsError } = await supabase
        .from('access_logs')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .order('timestamp', { ascending: false })
        .limit(100);

      if (logsError) throw logsError;

      setUsers(usersData || []);
      setRoles(rolesData || []);
      setPermissions(permissionsData || []);
      setSecurityGroups(groupsData || []);
      setAccessLogs(logsData || []);
    } catch (error) {
      console.error('Error fetching access control data:', error);
      // Fallback to mock data
      generateMockData();
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  // Generate mock data for demonstration
  const generateMockData = useCallback(() => {
    const mockUsers: User[] = [
      {
        id: '1',
        email: 'admin@company.com',
        full_name: 'System Administrator',
        role: 'System Administrator',
        department: 'IT',
        status: 'active',
        last_login: new Date().toISOString(),
        mfa_enabled: true,
        ip_restrictions: ['192.168.1.0/24', '10.0.0.0/8'],
        org_id: 'demo'
      },
      {
        id: '2',
        email: 'compliance@company.com',
        full_name: 'Compliance Manager',
        role: 'Compliance Manager',
        department: 'Compliance',
        status: 'active',
        last_login: new Date(Date.now() - 3600000).toISOString(),
        mfa_enabled: true,
        ip_restrictions: ['192.168.1.0/24'],
        org_id: 'demo'
      },
      {
        id: '3',
        email: 'analyst@company.com',
        full_name: 'Data Analyst',
        role: 'Data Analyst',
        department: 'Analytics',
        status: 'active',
        last_login: new Date(Date.now() - 7200000).toISOString(),
        mfa_enabled: false,
        ip_restrictions: ['192.168.1.0/24'],
        org_id: 'demo'
      }
    ];

    const mockRoles: Role[] = [
      {
        id: '1',
        name: 'System Administrator',
        description: 'Full system access and control',
        permissions: [
          {
            id: 'perm_1',
            name: 'Full System Access',
            description: 'Access to all system resources',
            resource: '*',
            action: 'admin',
            scope: 'global',
            org_id: 'demo'
          }
        ],
        is_system: true,
        created_at: new Date(Date.now() - 2592000000).toISOString(),
        updated_at: new Date().toISOString(),
        org_id: 'demo'
      },
      {
        id: '2',
        name: 'Compliance Manager',
        description: 'Access to compliance and regulatory data',
        permissions: [
          {
            id: 'perm_2',
            name: 'Compliance Data Access',
            description: 'Read and write access to compliance data',
            resource: 'compliance',
            action: 'write',
            scope: 'department',
            org_id: 'demo'
          }
        ],
        is_system: false,
        created_at: new Date(Date.now() - 5184000000).toISOString(),
        updated_at: new Date(Date.now() - 86400000).toISOString(),
        org_id: 'demo'
      }
    ];

    const mockPermissions: Permission[] = [
      {
        id: 'perm_1',
        name: 'Full System Access',
        description: 'Access to all system resources',
        resource: '*',
        action: 'admin',
        scope: 'global',
        org_id: 'demo'
      },
      {
        id: 'perm_2',
        name: 'Compliance Data Access',
        description: 'Read and write access to compliance data',
        resource: 'compliance',
        action: 'write',
        scope: 'department',
        org_id: 'demo'
      },
      {
        id: 'perm_3',
        name: 'User Management',
        description: 'Create, update, and delete users',
        resource: 'users',
        action: 'write',
        scope: 'global',
        org_id: 'demo'
      }
    ];

    const mockGroups: SecurityGroup[] = [
      {
        id: '1',
        name: 'IT Administrators',
        description: 'IT department administrators',
        members: ['user_1'],
        permissions: ['perm_1', 'perm_3'],
        ip_whitelist: ['192.168.1.0/24', '10.0.0.0/8'],
        created_at: new Date(Date.now() - 2592000000).toISOString(),
        org_id: 'demo'
      },
      {
        id: '2',
        name: 'Compliance Team',
        description: 'Compliance and regulatory team',
        members: ['user_2'],
        permissions: ['perm_2'],
        ip_whitelist: ['192.168.1.0/24'],
        created_at: new Date(Date.now() - 5184000000).toISOString(),
        org_id: 'demo'
      }
    ];

    const mockLogs: AccessLog[] = [
      {
        id: '1',
        user_id: 'user_1',
        user_email: 'admin@company.com',
        action: 'login',
        resource: 'system',
        ip_address: '192.168.1.100',
        user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        timestamp: new Date().toISOString(),
        success: true,
        details: 'Successful login',
        org_id: 'demo'
      },
      {
        id: '2',
        user_id: 'user_2',
        user_email: 'compliance@company.com',
        action: 'data_access',
        resource: 'compliance_data',
        ip_address: '192.168.1.150',
        user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X)',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        success: true,
        details: 'Accessed compliance report',
        org_id: 'demo'
      }
    ];

    setUsers(mockUsers);
    setRoles(mockRoles);
    setPermissions(mockPermissions);
    setSecurityGroups(mockGroups);
    setAccessLogs(mockLogs);
  }, []);

  // Initial data fetch
  useEffect(() => {
    fetchAccessControlData().catch(() => {
      generateMockData();
    });
  }, [fetchAccessControlData, generateMockData]);

  // Helper functions for styling
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'suspended': return 'text-red-600 bg-red-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'expired': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'read': return 'text-blue-600 bg-blue-100';
      case 'write': return 'text-green-600 bg-green-100';
      case 'delete': return 'text-red-600 bg-red-100';
      case 'admin': return 'text-purple-600 bg-purple-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getScopeColor = (scope: string) => {
    switch (scope) {
      case 'global': return 'text-purple-600 bg-purple-100';
      case 'department': return 'text-blue-600 bg-blue-100';
      case 'personal': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Access Control Manager</h1>
          <p className="text-gray-600 mt-2">
            Manage users, roles, permissions, and security groups for enterprise access control
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="mb-6">
          <nav className="flex space-x-8">
            {[
              { id: 'users', label: 'Users', icon: '👥' },
              { id: 'roles', label: 'Roles', icon: '🔑' },
              { id: 'permissions', label: 'Permissions', icon: '📋' },
              { id: 'groups', label: 'Security Groups', icon: '🛡️' },
              { id: 'logs', label: 'Access Logs', icon: '📊' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id as 'users' | 'roles' | 'groups' | 'permissions' | 'logs')}
                className={`flex items-center space-x-2 px-3 py-2 rounded-md font-medium transition-colors ${
                  selectedTab === tab.id
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        {selectedTab === 'users' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">User Management</h2>
              <button
                onClick={() => setShowUserModal(true)}
                className="px-4 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition-colors"
              >
                + Add User
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      MFA
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Login
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{user.full_name}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {user.role}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {user.department}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(user.status)}`}>
                          {user.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {user.mfa_enabled ? '✅' : '❌'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(user.last_login).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => setSelectedUser(user)}
                          className="text-blue-600 hover:text-blue-900 mr-3"
                        >
                          Edit
                        </button>
                        <button className="text-red-600 hover:text-red-900">
                          Suspend
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {selectedTab === 'roles' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Role Management</h2>
              <button
                onClick={() => setShowRoleModal(true)}
                className="px-4 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition-colors"
              >
                + Add Role
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {roles.map((role) => (
                <div key={role.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium text-gray-900">{role.name}</h3>
                    {role.is_system && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                        System
                      </span>
                    )}
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-3">{role.description}</p>
                  
                  <div className="mb-3">
                    <div className="text-xs text-gray-500 mb-1">Permissions:</div>
                    <div className="flex flex-wrap gap-1">
                      {role.permissions.map((permission) => (
                        <span key={permission.id} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                          {permission.name}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>Updated: {new Date(role.updated_at).toLocaleDateString()}</span>
                    <button
                      onClick={() => setSelectedRole(role)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedTab === 'permissions' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Permission Management</h2>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Permission
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Resource
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Action
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Scope
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Description
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {permissions.map((permission) => (
                    <tr key={permission.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {permission.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {permission.resource}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getActionColor(permission.action)}`}>
                          {permission.action}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getScopeColor(permission.scope)}`}>
                          {permission.scope}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {permission.description}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {selectedTab === 'groups' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Security Groups</h2>
              <button
                onClick={() => setShowGroupModal(true)}
                className="px-4 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition-colors"
              >
                + Add Group
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {securityGroups.map((group) => (
                <div key={group.id} className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">{group.name}</h3>
                  <p className="text-sm text-gray-600 mb-3">{group.description}</p>
                  
                  <div className="mb-3">
                    <div className="text-xs text-gray-500 mb-1">Members: {group.members.length}</div>
                    <div className="text-xs text-gray-500 mb-1">Permissions: {group.permissions.length}</div>
                  </div>
                  
                  <div className="text-xs text-gray-500">
                    Created: {new Date(group.created_at).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedTab === 'logs' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Access Logs</h2>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Action
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Resource
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      IP Address
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Timestamp
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {accessLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {log.user_email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {log.action}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {log.resource}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {log.ip_address}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          log.success ? 'text-green-600 bg-green-100' : 'text-red-600 bg-red-100'
                        }`}>
                          {log.success ? 'Success' : 'Failed'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AccessControlManager;
