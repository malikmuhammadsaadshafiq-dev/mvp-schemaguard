'use client'

import { useState, useEffect, useMemo } from 'react'
import { 
  Database, 
  GitPullRequest, 
  Shield, 
  Users, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Search,
  Filter,
  Download,
  Moon,
  Sun,
  Plus,
  Trash2,
  ChevronDown,
  FileCode,
  Activity,
  Settings,
  Home,
  LayoutDashboard,
  User,
  Copy,
  Check
} from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Toast } from '@/components/ui/Toast'
import { Skeleton } from '@/components/ui/Skeleton'
import { Badge } from '@/components/ui/Badge'
import { cn, generateId, formatDate } from '@/lib/utils'

interface Migration {
  id: string
  title: string
  version: string
  environment: 'development' | 'staging' | 'production'
  status: 'pending' | 'approved' | 'applied' | 'rejected'
  author: string
  createdAt: string
  sqlScript: string
  description: string
  approvals: number
  reviewers: string[]
  tablesAffected: string[]
}

const INITIAL_MIGRATIONS: Migration[] = [
  {
    id: '1',
    title: 'Add user authentication tables',
    version: '1.2.0',
    environment: 'production',
    status: 'applied',
    author: 'Sarah Chen',
    createdAt: '2024-03-15',
    sqlScript: 'CREATE TABLE users (id UUID PRIMARY KEY, email VARCHAR(255) UNIQUE, password_hash VARCHAR(255), created_at TIMESTAMP);',
    description: 'Creates the core user authentication tables with UUID primary keys and secure password storage. Includes indexes on email for faster lookups during login.',
    approvals: 3,
    reviewers: ['Mike Ross', 'Emma Wilson', 'David Kim'],
    tablesAffected: ['users', 'sessions']
  },
  {
    id: '2',
    title: 'Create indexes on orders table',
    version: '1.2.1',
    environment: 'staging',
    status: 'approved',
    author: 'James Rodriguez',
    createdAt: '2024-03-18',
    sqlScript: 'CREATE INDEX idx_orders_user_id ON orders(user_id); CREATE INDEX idx_orders_created_at ON orders(created_at DESC);',
    description: 'Adds composite indexes to improve query performance for the orders dashboard. Reduces load time by approximately 40% based on query analysis.',
    approvals: 2,
    reviewers: ['Sarah Chen', 'Mike Ross'],
    tablesAffected: ['orders']
  },
  {
    id: '3',
    title: 'Add soft delete to products',
    version: '1.3.0',
    environment: 'development',
    status: 'pending',
    author: 'Emma Wilson',
    createdAt: '2024-03-20',
    sqlScript: 'ALTER TABLE products ADD COLUMN deleted_at TIMESTAMP DEFAULT NULL; CREATE INDEX idx_products_deleted_at ON products(deleted_at);',
    description: 'Implements soft delete functionality for the products catalog. Allows recovery of accidentally deleted items and maintains referential integrity with order history.',
    approvals: 1,
    reviewers: ['David Kim'],
    tablesAffected: ['products']
  },
  {
    id: '4',
    title: 'Normalize customer addresses',
    version: '1.3.1',
    environment: 'development',
    status: 'pending',
    author: 'Mike Ross',
    createdAt: '2024-03-21',
    sqlScript: 'CREATE TABLE addresses (id UUID PRIMARY KEY, customer_id UUID REFERENCES customers(id), street VARCHAR(255), city VARCHAR(100), postal_code VARCHAR(20));',
    description: 'Separates address data into dedicated table to support multiple shipping addresses per customer. Includes data migration script for existing records.',
    approvals: 0,
    reviewers: [],
    tablesAffected: ['customers', 'addresses']
  },
  {
    id: '5',
    title: 'Add inventory tracking triggers',
    version: '1.4.0',
    environment: 'staging',
    status: 'rejected',
    author: 'David Kim',
    createdAt: '2024-03-22',
    sqlScript: 'CREATE TRIGGER update_inventory AFTER INSERT ON order_items FOR EACH ROW EXECUTE FUNCTION decrement_stock();',
    description: 'Automated inventory management triggers that update stock levels when orders are placed. Includes rollback procedures and stock validation checks.',
    approvals: 1,
    reviewers: ['Emma Wilson'],
    tablesAffected: ['inventory', 'order_items']
  },
  {
    id: '6',
    title: 'Implement audit logging',
    version: '1.4.1',
    environment: 'production',
    status: 'applied',
    author: 'Sarah Chen',
    createdAt: '2024-03-25',
    sqlScript: 'CREATE TABLE audit_logs (id UUID PRIMARY KEY, table_name VARCHAR(50), record_id UUID, action VARCHAR(20), changed_at TIMESTAMP, changed_by VARCHAR(100));',
    description: 'Comprehensive audit trail system tracking all data modifications. Supports GDPR compliance requirements and security auditing needs.',
    approvals: 3,
    reviewers: ['James Rodriguez', 'Mike Ross', 'Emma Wilson'],
    tablesAffected: ['audit_logs']
  },
  {
    id: '7',
    title: 'Optimize payment transactions',
    version: '1.5.0',
    environment: 'staging',
    status: 'approved',
    author: 'James Rodriguez',
    createdAt: '2024-03-28',
    sqlScript: 'ALTER TABLE payments ADD COLUMN transaction_metadata JSONB; CREATE INDEX idx_payments_metadata ON payments USING GIN(transaction_metadata);',
    description: 'Adds JSONB column for flexible payment gateway metadata storage. Improves reporting capabilities for payment analytics dashboard.',
    approvals: 2,
    reviewers: ['Sarah Chen', 'David Kim'],
    tablesAffected: ['payments']
  },
  {
    id: '8',
    title: 'Add subscription billing tables',
    version: '1.6.0',
    environment: 'development',
    status: 'pending',
    author: 'Emma Wilson',
    createdAt: '2024-04-01',
    sqlScript: 'CREATE TABLE subscriptions (id UUID PRIMARY KEY, customer_id UUID, plan_id VARCHAR(50), status VARCHAR(20), current_period_start TIMESTAMP, current_period_end TIMESTAMP);',
    description: 'New subscription management schema supporting recurring billing cycles. Includes tables for plans, subscription items, and billing cycles.',
    approvals: 0,
    reviewers: [],
    tablesAffected: ['subscriptions', 'subscription_items', 'plans']
  },
  {
    id: '9',
    title: 'Create materialized view for analytics',
    version: '1.6.1',
    environment: 'staging',
    status: 'pending',
    author: 'Mike Ross',
    createdAt: '2024-04-02',
    sqlScript: 'CREATE MATERIALIZED VIEW daily_revenue AS SELECT DATE(created_at) as date, SUM(amount) as total FROM orders GROUP BY DATE(created_at);',
    description: 'Pre-computed daily revenue aggregates to speed up admin dashboard loading. Includes refresh strategy and indexes on the materialized view.',
    approvals: 1,
    reviewers: ['James Rodriguez'],
    tablesAffected: ['orders']
  },
  {
    id: '10',
    title: 'Add multi-region support',
    version: '2.0.0',
    environment: 'development',
    status: 'pending',
    author: 'David Kim',
    createdAt: '2024-04-05',
    sqlScript: 'ALTER TABLE orders ADD COLUMN region_code VARCHAR(10); CREATE TABLE regions (code VARCHAR(10) PRIMARY KEY, name VARCHAR(100), currency VARCHAR(3));',
    description: 'Major schema update to support international expansion. Adds region codes to orders and lookup tables for regional pricing and compliance.',
    approvals: 0,
    reviewers: [],
    tablesAffected: ['orders', 'regions', 'products']
  },
  {
    id: '11',
    title: 'Implement row-level security',
    version: '1.7.0',
    environment: 'production',
    status: 'applied',
    author: 'Sarah Chen',
    createdAt: '2024-04-08',
    sqlScript: 'ALTER TABLE customers ENABLE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON customers USING (tenant_id = current_setting(\'app.current_tenant\')::UUID);',
    description: 'Enables PostgreSQL row-level security for multi-tenant data isolation. Critical security enhancement for enterprise customers.',
    approvals: 3,
    reviewers: ['Mike Ross', 'Emma Wilson', 'James Rodriguez'],
    tablesAffected: ['customers', 'orders', 'payments']
  },
  {
    id: '12',
    title: 'Add webhook event logging',
    version: '1.7.1',
    environment: 'staging',
    status: 'approved',
    author: 'James Rodriguez',
    createdAt: '2024-04-10',
    sqlScript: 'CREATE TABLE webhook_events (id UUID PRIMARY KEY, endpoint VARCHAR(500), payload JSONB, status_code INTEGER, created_at TIMESTAMP);',
    description: 'Dedicated table for tracking outgoing webhook deliveries. Supports retry logic monitoring and debugging integration issues with third-party services.',
    approvals: 2,
    reviewers: ['David Kim', 'Sarah Chen'],
    tablesAffected: ['webhook_events']
  }
]

export default function SchemaGuard() {
  const [activeTab, setActiveTab] = useState<'home' | 'dashboard' | 'settings'>('home')
  const [migrations, setMigrations] = useState<Migration[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'date' | 'status' | 'author'>('date')
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null)
  const [darkMode, setDarkMode] = useState(false)
  const [userName, setUserName] = useState('Alex Thompson')
  const [showAddModal, setShowAddModal] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  
  // Form states
  const [formData, setFormData] = useState({
    title: '',
    version: '',
    environment: 'development' as const,
    description: '',
    sqlScript: '',
    author: ''
  })
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  // Load initial data
  useEffect(() => {
    const saved = localStorage.getItem('schema-guard-migrations')
    const savedDarkMode = localStorage.getItem('schema-guard-darkmode')
    const savedUserName = localStorage.getItem('schema-guard-username')
    
    if (saved) {
      setMigrations(JSON.parse(saved))
    } else {
      setMigrations(INITIAL_MIGRATIONS)
    }
    
    if (savedDarkMode) {
      setDarkMode(JSON.parse(savedDarkMode))
    }
    
    if (savedUserName) {
      setUserName(savedUserName)
    }
    
    // Simulate loading
    setTimeout(() => setLoading(false), 800)
  }, [])

  // Persist to localStorage
  useEffect(() => {
    if (!loading) {
      localStorage.setItem('schema-guard-migrations', JSON.stringify(migrations))
    }
  }, [migrations, loading])

  useEffect(() => {
    localStorage.setItem('schema-guard-darkmode', JSON.stringify(darkMode))
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  useEffect(() => {
    localStorage.setItem('schema-guard-username', userName)
  }, [userName])

  const filteredMigrations = useMemo(() => {
    let filtered = migrations.filter(m => 
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.version.includes(searchQuery)
    )
    
    filtered.sort((a, b) => {
      if (sortBy === 'date') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      if (sortBy === 'status') return a.status.localeCompare(b.status)
      if (sortBy === 'author') return a.author.localeCompare(b.author)
      return 0
    })
    
    return filtered
  }, [migrations, searchQuery, sortBy])

  const stats = useMemo(() => {
    const total = migrations.length
    const applied = migrations.filter(m => m.status === 'applied').length
    const pending = migrations.filter(m => m.status === 'pending').length
    const approved = migrations.filter(m => m.status === 'approved').length
    const rejected = migrations.filter(m => m.status === 'rejected').length
    const completionRate = total > 0 ? Math.round((applied / total) * 100) : 0
    
    return { total, applied, pending, approved, rejected, completionRate }
  }, [migrations])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.title.trim()) errors.title = 'Title is required'
    if (!formData.version.trim()) errors.version = 'Version is required'
    if (!formData.description.trim()) errors.description = 'Description is required'
    if (!formData.sqlScript.trim()) errors.sqlScript = 'SQL script is required'
    if (!formData.author.trim()) errors.author = 'Author name is required'
    
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return
    
    const newMigration: Migration = {
      id: generateId(),
      ...formData,
      status: 'pending',
      createdAt: new Date().toISOString().split('T')[0],
      approvals: 0,
      reviewers: [],
      tablesAffected: ['new_table']
    }
    
    setMigrations([newMigration, ...migrations])
    setFormData({ title: '', version: '', environment: 'development', description: '', sqlScript: '', author: '' })
    setShowAddModal(false)
    setToast({ message: 'Migration created successfully', type: 'success' })
  }

  const handleDelete = (id: string) => {
    setDeletingId(id)
    setTimeout(() => {
      setMigrations(migrations.filter(m => m.id !== id))
      setDeletingId(null)
      setToast({ message: 'Migration deleted', type: 'info' })
    }, 300)
  }

  const handleApprove = (id: string) => {
    setMigrations(migrations.map(m => 
      m.id === id ? { ...m, status: 'approved' as const, approvals: m.approvals + 1 } : m
    ))
    setToast({ message: 'Migration approved', type: 'success' })
  }

  const handleReject = (id: string) => {
    setMigrations(migrations.map(m => 
      m.id === id ? { ...m, status: 'rejected' as const } : m
    ))
    setToast({ message: 'Migration rejected', type: 'error' })
  }

  const handleExport = () => {
    const data = JSON.stringify(migrations, null, 2)
    navigator.clipboard.writeText(data)
    setToast({ message: 'Data copied to clipboard', type: 'success' })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'applied': return 'success'
      case 'approved': return 'info'
      case 'pending': return 'warning'
      case 'rejected': return 'error'
      default: return 'default'
    }
  }

  const renderHome = () => (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[clamp(2rem,5vw,3.5rem)] font-bold text-gray-800 tracking-tight leading-tight">
            Schema Migrations
          </h1>
          <p className="text-gray-600 mt-2 text-lg">Manage and review database schema changes across environments</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 bg-indigo-400 text-white font-semibold rounded-2xl px-6 py-3 shadow-button hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all duration-200"
        >
          <Plus className="w-5 h-5" />
          New Migration
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search migrations, authors, versions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'date' | 'status' | 'author')}
            className="pl-10 pr-8 py-3 rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 appearance-none cursor-pointer"
          >
            <option value="date">Sort by Date</option>
            <option value="status">Sort by Status</option>
            <option value="author">Sort by Author</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Skeleton className="h-64" count={6} />
        </div>
      ) : filteredMigrations.length === 0 ? (
        <Card className="text-center py-16" hover={false}>
          <Database className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No migrations found</h3>
          <p className="text-gray-600 mb-6">Get started by creating your first schema migration</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 bg-indigo-400 text-white font-semibold rounded-2xl px-6 py-3 shadow-button hover:-translate-y-0.5 active:translate-y-0 transition-all"
          >
            <Plus className="w-5 h-5" />
            Add your first migration
          </button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMigrations.map((migration, index) => (
            <div
              key={migration.id}
              className={cn(
                "transition-all duration-300",
                deletingId === migration.id && "opacity-0 -translate-x-full"
              )}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <Card className="h-full flex flex-col">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
                      <FileCode className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800 line-clamp-1">{migration.title}</h3>
                      <p className="text-sm text-gray-500">v{migration.version}</p>
                    </div>
                  </div>
                  <Badge variant={getStatusColor(migration.status)}>
                    {migration.status}
                  </Badge>
                </div>
                
                <p className="text-gray-600 text-sm mb-4 line-clamp-2 flex-1">{migration.description}</p>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Environment</span>
                    <span className="font-medium text-gray-700 capitalize">{migration.environment}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Author</span>
                    <span className="font-medium text-gray-700">{migration.author}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Created</span>
                    <span className="font-medium text-gray-700">{formatDate(migration.createdAt)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Approvals</span>
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4 text-gray-400" />
                      <span className="font-medium text-gray-700">{migration.approvals}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                  {migration.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleApprove(migration.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-green-100 text-green-700 font-medium text-sm hover:bg-green-200 active:scale-95 transition-all"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(migration.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-red-100 text-red-700 font-medium text-sm hover:bg-red-200 active:scale-95 transition-all"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => handleDelete(migration.id)}
                    className="p-2 rounded-xl hover:bg-red-50 text-gray-400 hover:text-red-600 active:scale-95 transition-all"
                    aria-label="Delete migration"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  )

  const renderDashboard = () => (
    <div className="space-y-8">
      <div>
        <h1 className="text-[clamp(2rem,5vw,3.5rem)] font-bold text-gray-800 tracking-tight">Dashboard</h1>
        <p className="text-gray-600 mt-2 text-lg">Overview of your schema migration pipeline</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card hover={false} className="bg-gradient-to-br from-indigo-50 to-purple-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Migrations</p>
              <p className="text-3xl font-bold text-gray-800">{stats.total}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-indigo-100 flex items-center justify-center">
              <Database className="w-6 h-6 text-indigo-600" />
            </div>
          </div>
        </Card>

        <Card hover={false} className="bg-gradient-to-br from-green-50 to-emerald-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Applied</p>
              <p className="text-3xl font-bold text-gray-800">{stats.applied}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-green-100 flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </Card>

        <Card hover={false} className="bg-gradient-to-br from-amber-50 to-orange-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Pending Review</p>
              <p className="text-3xl font-bold text-gray-800">{stats.pending}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center">
              <Clock className="w-6 h-6 text-amber-600" />
            </div>
          </div>
        </Card>

        <Card hover={false} className="bg-gradient-to-br from-blue-50 to-indigo-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Completion Rate</p>
              <p className="text-3xl font-bold text-gray-800">{stats.completionRate}%</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center">
              <Activity className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card hover={false}>
          <h2 className="text-xl font-bold text-gray-800 mb-6">Status Breakdown</h2>
          <div className="space-y-4">
            {[
              { label: 'Applied', count: stats.applied, color: 'bg-green-500', total: stats.total },
              { label: 'Approved', count: stats.approved, color: 'bg-blue-500', total: stats.total },
              { label: 'Pending', count: stats.pending, color: 'bg-amber-500', total: stats.total },
              { label: 'Rejected', count: stats.rejected, color: 'bg-red-500', total: stats.total },
            ].map((item) => (
              <div key={item.label} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-gray-700">{item.label}</span>
                  <span className="text-gray-600">{item.count} ({item.total > 0 ? Math.round((item.count / item.total) * 100) : 0}%)</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className={cn("h-full rounded-full transition-all duration-500", item.color)}
                    style={{ width: `${item.total > 0 ? (item.count / item.total) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card hover={false}>
          <h2 className="text-xl font-bold text-gray-800 mb-6">Recent Activity</h2>
          <div className="space-y-4">
            {migrations.slice(0, 5).map((migration) => (
              <div key={migration.id} className="flex items-start gap-3 pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                <div className={cn(
                  "w-2 h-2 rounded-full mt-2",
                  migration.status === 'applied' && "bg-green-500",
                  migration.status === 'approved' && "bg-blue-500",
                  migration.status === 'pending' && "bg-amber-500",
                  migration.status === 'rejected' && "bg-red-500"
                )} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800 line-clamp-1">{migration.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {migration.author} • {formatDate(migration.createdAt)}
                  </p>
                </div>
                <Badge variant={getStatusColor(migration.status)} className="text-xs">
                  {migration.status}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )

  const renderSettings = () => (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-[clamp(2rem,5vw,3.5rem)] font-bold text-gray-800 tracking-tight">Settings</h1>
        <p className="text-gray-600 mt-2 text-lg">Manage your preferences and account</p>
      </div>

      <Card hover={false}>
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <User className="w-5 h-5" />
          Profile
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Display Name</label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="e.g., Alex Thompson"
              className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-all"
            />
          </div>
        </div>
      </Card>

      <Card hover={false}>
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <Settings className="w-5 h-5" />
          Appearance
        </h2>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
              {darkMode ? <Moon className="w-5 h-5 text-gray-700" /> : <Sun className="w-5 h-5 text-amber-600" />}
            </div>
            <div>
              <p className="font-medium text-gray-800">Dark Mode</p>
              <p className="text-sm text-gray-500">Toggle between light and dark themes</p>
            </div>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={cn(
              "relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400",
              darkMode ? "bg-indigo-500" : "bg-gray-200"
            )}
          >
            <span
              className={cn(
                "inline-block h-5 w-5 transform rounded-full bg-white transition duration-200",
                darkMode ? "translate-x-6" : "translate-x-1"
              )}
            />
          </button>
        </div>
      </Card>

      <Card hover={false}>
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <Download className="w-5 h-5" />
          Data Management
        </h2>
        <div className="space-y-4">
          <p className="text-gray-600">Export all your migration data as JSON for backup or migration purposes.</p>
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 bg-indigo-400 text-white font-semibold rounded-2xl px-6 py-3 shadow-button hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all"
          >
            <Copy className="w-5 h-5" />
            Export to Clipboard
          </button>
        </div>
      </Card>
    </div>
  )

  return (
    <div className={cn("min-h-screen", darkMode && "dark")}>
      <nav className="sticky top-0 z-40 backdrop-blur-lg bg-white/80 border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                <Database className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                SchemaGuard
              </span>
            </div>
            
            <div className="flex items-center gap-1">
              {[
                { id: 'home', label: 'Migrations', icon: Home },
                { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
                { id: 'settings', label: 'Settings', icon: Settings },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as 'home' | 'dashboard' | 'settings')}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all duration-200",
                    activeTab === tab.id 
                      ? "bg-indigo-100 text-indigo-700" 
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  )}
                >
                  <tab.icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-fade-in-up" style={{ ['--delay' as string]: '0.1s' }}>
          {activeTab === 'home' && renderHome()}
          {activeTab === 'dashboard' && renderDashboard()}
          {activeTab === 'settings' && renderSettings()}
        </div>
      </main>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-[24px] shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-fade-in-up">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800">New Migration</h2>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  <XCircle className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Add user preferences table"
                  className={cn(
                    "w-full px-4 py-3 rounded-2xl border bg-white focus:outline-none focus:ring-2 transition-all",
                    formErrors.title ? "border-red-300 focus:ring-red-200" : "border-gray-200 focus:ring-indigo-200 focus:border-indigo-400"
                  )}
                />
                {formErrors.title && <p className="mt-1 text-sm text-red-600">{formErrors.title}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Version</label>
                  <input
                    type="text"
                    value={formData.version}
                    onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                    placeholder="e.g., 1.2.0"
                    className={cn(
                      "w-full px-4 py-3 rounded-2xl border bg-white focus:outline-none focus:ring-2 transition-all",
                      formErrors.version ? "border-red-300 focus:ring-red-200" : "border-gray-200 focus:ring-indigo-200 focus:border-indigo-400"
                    )}
                  />
                  {formErrors.version && <p className="mt-1 text-sm text-red-600">{formErrors.version}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Environment</label>
                  <select
                    value={formData.environment}
                    onChange={(e) => setFormData({ ...formData, environment: e.target.value as 'development' })}
                    className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
                  >
                    <option value="development">Development</option>
                    <option value="staging">Staging</option>
                    <option value="production">Production</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Author</label>
                <input
                  type="text"
                  value={formData.author}
                  onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  placeholder="e.g., Jane Smith"
                  className={cn(
                    "w-full px-4 py-3 rounded-2xl border bg-white focus:outline-none focus:ring-2 transition-all",
                    formErrors.author ? "border-red-300 focus:ring-red-200" : "border-gray-200 focus:ring-indigo-200 focus:border-indigo-400"
                  )}
                />
                {formErrors.author && <p className="mt-1 text-sm text-red-600">{formErrors.author}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the purpose and impact of this migration..."
                  rows={3}
                  className={cn(
                    "w-full px-4 py-3 rounded-2xl border bg-white focus:outline-none focus:ring-2 transition-all resize-none",
                    formErrors.description ? "border-red-300 focus:ring-red-200" : "border-gray-200 focus:ring-indigo-200 focus:border-indigo-400"
                  )}
                />
                {formErrors.description && <p className="mt-1 text-sm text-red-600">{formErrors.description}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">SQL Script</label>
                <textarea
                  value={formData.sqlScript}
                  onChange={(e) => setFormData({ ...formData, sqlScript: e.target.value })}
                  placeholder="CREATE TABLE example (id UUID PRIMARY KEY, name VARCHAR(255));"
                  rows={4}
                  className={cn(
                    "w-full px-4 py-3 rounded-2xl border bg-white focus:outline-none focus:ring-2 transition-all resize-none font-mono text-sm",
                    formErrors.sqlScript ? "border-red-300 focus:ring-red-200" : "border-gray-200 focus:ring-indigo-200 focus:border-indigo-400"
                  )}
                />
                {formErrors.sqlScript && <p className="mt-1 text-sm text-red-600">{formErrors.sqlScript}</p>}
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-6 py-3 rounded-2xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 active:scale-95 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-indigo-400 text-white font-semibold rounded-2xl px-6 py-3 shadow-button hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all"
                >
                  Create Migration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}