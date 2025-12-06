import WorkshopButton from '@/components/ui/WorkshopButton';
import WorkshopCard from '@/components/ui/WorkshopCard';
import { BorderRadius, Spacing, WorkshopColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { DatabaseService } from '@/services/database';
import {
    DashboardStats,
    RecentActivity,
    ServiceOrder,
    ServiceStatus,
} from '@/types/models';
import { formatCurrency, formatDate } from '@/utils/helpers';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function DashboardScreen() {
    const { user } = useAuth();
    const router = useRouter();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [activities, setActivities] = useState<RecentActivity[]>([]);
    const [recentOrders, setRecentOrders] = useState<ServiceOrder[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    const isAdmin = user?.role === 'admin';

    const loadDashboardData = async () => {
        try {
            const [dashboardStats, recentActivities, orders] = await Promise.all([
                DatabaseService.getDashboardStats(),
                DatabaseService.getRecentActivities(5),
                DatabaseService.getServiceOrders({ sortBy: 'date', sortOrder: 'desc' }),
            ]);

            setStats(dashboardStats);
            setActivities(recentActivities);
            setRecentOrders(orders.slice(0, 5));
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await loadDashboardData();
        setRefreshing(false);
    };

    useEffect(() => {
        loadDashboardData();
    }, []);

    const getStatusColor = (status: ServiceStatus): string => {
        const statusColors: Record<ServiceStatus, string> = {
            new: WorkshopColors.statusNew,
            in_progress: WorkshopColors.statusInProgress,
            waiting_parts: WorkshopColors.statusWaiting,
            completed: WorkshopColors.statusCompleted,
            picked_up: WorkshopColors.statusPickedUp,
            cancelled: WorkshopColors.error,
        };
        return statusColors[status];
    };

    const getStatusLabel = (status: ServiceStatus): string => {
        const statusLabels: Record<ServiceStatus, string> = {
            new: 'Baru',
            in_progress: 'Diproses',
            waiting_parts: 'Menunggu Part',
            completed: 'Selesai',
            picked_up: 'Diambil',
            cancelled: 'Dibatalkan',
        };
        return statusLabels[status];
    };

    const StatCard = ({ title, value, subtitle, color, onPress }: {
        title: string;
        value: string | number;
        subtitle?: string;
        color?: string;
        onPress?: () => void;
    }) => (
        <TouchableOpacity onPress={onPress} disabled={!onPress}>
            <WorkshopCard
                variant="elevated"
                padding="medium"
                style={[styles.statCard, color ? { backgroundColor: color } : {}]}
            >
                <Text style={styles.statTitle}>{title}</Text>
                <Text style={styles.statValue}>{value}</Text>
                {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
            </WorkshopCard>
        </TouchableOpacity>
    );

    const QuickActionButton = ({ title, onPress, variant = 'primary' }: {
        title: string;
        onPress: () => void;
        variant?: 'primary' | 'secondary' | 'outline';
    }) => (
        <WorkshopButton
            title={title}
            onPress={onPress}
            variant={variant}
            size="medium"
            containerStyle={styles.quickActionButton}
        />
    );

    return (
        <ScrollView
            style={styles.container}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
        >
            <View style={styles.header}>
                <Text style={styles.welcomeText}>
                    Selamat datang, {user?.fullName || user?.username}!
                </Text>
                <Text style={styles.roleText}>
                    {user?.role === 'admin' ? 'Administrator' : 'Mekanik'}
                </Text>
            </View>

            {/* Stats Cards */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Ringkasan Hari Ini</Text>
                <View style={styles.statsGrid}>
                    <StatCard
                        title="Total Order"
                        value={stats?.totalServiceOrders || 0}
                        subtitle="Hari ini"
                        onPress={() => router.push('/(tabs)/service-orders')}
                    />
                    <StatCard
                        title="Pending"
                        value={stats?.pendingServiceOrders || 0}
                        subtitle="Perlu ditangani"
                        color={WorkshopColors.statusInProgress}
                        onPress={() => router.push('/(tabs)/service-orders')}
                    />
                    <StatCard
                        title="Selesai"
                        value={stats?.completedToday || 0}
                        subtitle="Hari ini"
                        color={WorkshopColors.statusCompleted}
                        onPress={() => router.push('/(tabs)/service-orders')}
                    />
                    <StatCard
                        title="Pendapatan"
                        value={formatCurrency(stats?.totalRevenue || 0)}
                        subtitle="Total"
                        color={WorkshopColors.success}
                    />
                </View>
            </View>

            {/* Quick Actions */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Aksi Cepat</Text>
                <View style={styles.quickActionsGrid}>
                    <QuickActionButton
                        title="Order Baru"
                        onPress={() => router.push('/service-orders')}
                    />
                    {isAdmin && (
                        <QuickActionButton
                            title="Tambah Pelanggan"
                            onPress={() => router.push('/customers')}
                            variant="secondary"
                        />
                    )}
                    <QuickActionButton
                        title="Cek Inventory"
                        onPress={() => router.push('/inventory')}
                        variant="outline"
                    />
                    {isAdmin && (
                        <QuickActionButton
                            title="Laporan"
                            onPress={() => router.push('/(tabs)/dashboard')}
                            variant="secondary"
                        />
                    )}
                </View>
            </View>

            {/* Recent Orders */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Order Terbaru</Text>
                {recentOrders.length === 0 ? (
                    <WorkshopCard padding="medium">
                        <Text style={styles.emptyText}>Belum ada order hari ini</Text>
                    </WorkshopCard>
                ) : (
                    recentOrders.map((order) => (
                        <WorkshopCard
                            key={order.id}
                            padding="medium"
                            style={styles.orderCard}
                        >
                            <View style={styles.orderHeader}>
                                <Text style={styles.orderNumber}>{order.soNumber}</Text>
                                <View
                                    style={[
                                        styles.statusBadge,
                                        { backgroundColor: getStatusColor(order.status) },
                                    ]}
                                >
                                    <Text style={styles.statusText}>{getStatusLabel(order.status)}</Text>
                                </View>
                            </View>
                            <Text style={styles.orderComplaint} numberOfLines={2}>
                                {order.complaint}
                            </Text>
                            <Text style={styles.orderDate}>
                                {formatDate(order.createdAt)}
                            </Text>
                        </WorkshopCard>
                    ))
                )}
            </View>

            {/* Recent Activities */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Aktivitas Terbaru</Text>
                {activities.length === 0 ? (
                    <WorkshopCard padding="medium">
                        <Text style={styles.emptyText}>Belum ada aktivitas</Text>
                    </WorkshopCard>
                ) : (
                    activities.map((activity) => (
                        <WorkshopCard key={activity.id} padding="medium" style={styles.activityCard}>
                            <View style={styles.activityHeader}>
                                <Text style={styles.activityTitle}>{activity.title}</Text>
                                <Text style={styles.activityTime}>
                                    {formatDate(activity.timestamp)}
                                </Text>
                            </View>
                            <Text style={styles.activityDescription}>
                                {activity.description}
                            </Text>
                        </WorkshopCard>
                    ))
                )}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: WorkshopColors.background,
    },
    header: {
        padding: Spacing.lg,
        backgroundColor: WorkshopColors.surface,
        borderBottomWidth: 1,
        borderBottomColor: WorkshopColors.border,
    },
    welcomeText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: WorkshopColors.text,
        marginBottom: Spacing.xs,
    },
    roleText: {
        fontSize: 16,
        color: WorkshopColors.textSecondary,
    },
    section: {
        padding: Spacing.lg,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: WorkshopColors.text,
        marginBottom: Spacing.md,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.md,
    },
    statCard: {
        width: '48%',
        minHeight: 100,
    },
    statTitle: {
        fontSize: 14,
        color: WorkshopColors.textSecondary,
        marginBottom: Spacing.xs,
    },
    statValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: WorkshopColors.text,
        marginBottom: Spacing.xs,
    },
    statSubtitle: {
        fontSize: 12,
        color: WorkshopColors.textSecondary,
    },
    quickActionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.md,
    },
    quickActionButton: {
        width: '48%',
    },
    orderCard: {
        marginBottom: Spacing.sm,
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    orderNumber: {
        fontSize: 16,
        fontWeight: 'bold',
        color: WorkshopColors.text,
    },
    statusBadge: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.sm,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
        color: WorkshopColors.surface,
    },
    orderComplaint: {
        fontSize: 14,
        color: WorkshopColors.textSecondary,
        marginBottom: Spacing.sm,
    },
    orderDate: {
        fontSize: 12,
        color: WorkshopColors.textSecondary,
    },
    activityCard: {
        marginBottom: Spacing.sm,
    },
    activityHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    activityTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: WorkshopColors.text,
    },
    activityTime: {
        fontSize: 12,
        color: WorkshopColors.textSecondary,
    },
    activityDescription: {
        fontSize: 14,
        color: WorkshopColors.textSecondary,
    },
    emptyText: {
        textAlign: 'center',
        color: WorkshopColors.textSecondary,
        fontSize: 16,
    },
});