import WorkshopButton from '@/components/ui/WorkshopButton';
import WorkshopCard from '@/components/ui/WorkshopCard';
import { Spacing, WorkshopColors } from '@/constants/theme';
import DatabaseService from '@/services/database';
import { Customer, Motorcycle, ServiceOrder, ServiceStatus, User } from '@/types/models';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Box, Button, Divider, Fab, FormControl, HStack, Icon, Input, Modal, Select, Text, useToast, VStack } from 'native-base';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

export default function ServiceOrdersScreen() {
    const [serviceOrders, setServiceOrders] = useState<ServiceOrder[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
    const [mechanics, setMechanics] = useState<User[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('');
    const [showOrderModal, setShowOrderModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<ServiceOrder | null>(null);

    // Form states
    const [orderCustomerId, setOrderCustomerId] = useState('');
    const [orderMotorcycleId, setOrderMotorcycleId] = useState('');
    const [orderComplaint, setOrderComplaint] = useState('');
    const [orderServiceType, setOrderServiceType] = useState('');
    const [orderMechanicId, setOrderMechanicId] = useState('');
    const [orderEstimatedCost, setOrderEstimatedCost] = useState('');
    const [orderEstimatedCompletion, setOrderEstimatedCompletion] = useState('');

    const toast = useToast();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [ordersData, customersData, motorcyclesData, mechanicsData] = await Promise.all([
                DatabaseService.getServiceOrders(),
                DatabaseService.getCustomers(),
                DatabaseService.getMotorcyclesByCustomer(''),
                DatabaseService.getUsersByRole('mechanic'),
            ]);

            setServiceOrders(ordersData);
            setCustomers(customersData);
            setMotorcycles(motorcyclesData);
            setMechanics(mechanicsData);
        } catch (error) {
            toast.show({
                title: 'Error',
                description: 'Gagal memuat data pesanan servis',
                variant: 'subtle',
            });
        }
    };

    const filteredOrders = serviceOrders.filter(order => {
        const matchesSearch =
            order.soNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.complaint.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesStatus = !selectedStatus || order.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    const getCustomerById = (customerId: string) => {
        return customers.find(c => c.id === customerId);
    };

    const getMotorcycleById = (motorcycleId: string) => {
        return motorcycles.find(m => m.id === motorcycleId);
    };

    const getMechanicById = (mechanicId: string) => {
        return mechanics.find(m => m.id === mechanicId);
    };

    const getCustomerMotorcycles = (customerId: string) => {
        return motorcycles.filter(m => m.customerId === customerId);
    };

    const getStatusColor = (status: ServiceStatus) => {
        switch (status) {
            case 'new': return WorkshopColors.secondary;
            case 'in_progress': return WorkshopColors.warning;
            case 'waiting_parts': return WorkshopColors.accent;
            case 'completed': return WorkshopColors.success;
            case 'picked_up': return WorkshopColors.secondary;
            default: return WorkshopColors.text;
        }
    };

    const getStatusLabel = (status: ServiceStatus) => {
        switch (status) {
            case 'new': return 'Baru';
            case 'in_progress': return 'Diproses';
            case 'waiting_parts': return 'Menunggu Suku Cadang';
            case 'completed': return 'Selesai';
            case 'picked_up': return 'Diambil';
            default: return status;
        }
    };

    const handleAddOrder = () => {
        setSelectedOrder(null);
        setOrderCustomerId('');
        setOrderMotorcycleId('');
        setOrderComplaint('');
        setOrderServiceType('');
        setOrderMechanicId('');
        setOrderEstimatedCost('');
        setOrderEstimatedCompletion('');
        setShowOrderModal(true);
    };

    const handleEditOrder = (order: ServiceOrder) => {
        setSelectedOrder(order);
        setOrderCustomerId(order.customerId);
        setOrderMotorcycleId(order.motorcycleId);
        setOrderComplaint(order.complaint);
        setOrderServiceType(order.serviceType);
        setOrderMechanicId(order.mechanicId || '');
        setOrderEstimatedCost('');
        setOrderEstimatedCompletion('');
        setShowOrderModal(true);
    };

    const handleSaveOrder = async () => {
        if (!orderCustomerId || !orderMotorcycleId || !orderComplaint.trim()) {
            toast.show({
                title: 'Error',
                description: 'Pelanggan, motor, dan keluhan wajib diisi',
                variant: 'subtle',
            });
            return;
        }

        try {
            const orderData = {
                customerId: orderCustomerId,
                motorcycleId: orderMotorcycleId,
                complaint: orderComplaint.trim(),
                serviceType: orderServiceType,
                mechanicId: orderMechanicId || undefined,
                estimatedCost: parseInt(orderEstimatedCost) || 0,
                estimatedCompletion: orderEstimatedCompletion,
                status: 'new' as ServiceStatus,
            };

            if (selectedOrder) {
                // For now, just show a message that update is not implemented
                toast.show({
                    title: 'Info',
                    description: 'Fitur update pesanan servis akan segera tersedia',
                    variant: 'subtle',
                });
                return;
            } else {
                await DatabaseService.createServiceOrder({
                    ...orderData,
                    priority: 'medium',
                    createdBy: 'current_user', // This should come from auth context
                    serviceType: orderServiceType as any, // Temporary fix for type issue
                    estimatedCompletion: orderEstimatedCompletion ? new Date(orderEstimatedCompletion) : undefined,
                });
                toast.show({
                    title: 'Sukses',
                    description: 'Pesanan servis berhasil dibuat',
                    variant: 'subtle',
                });
            }

            setShowOrderModal(false);
            loadData();
        } catch (error) {
            toast.show({
                title: 'Error',
                description: 'Gagal menyimpan pesanan servis',
                variant: 'subtle',
            });
        }
    };

    const handleUpdateStatus = async (orderId: string, newStatus: ServiceStatus) => {
        try {
            await DatabaseService.updateServiceOrderStatus(orderId, newStatus);
            toast.show({
                title: 'Sukses',
                description: 'Status pesanan berhasil diperbarui',
                variant: 'subtle',
            });
            loadData();
        } catch (error) {
            toast.show({
                title: 'Error',
                description: 'Gagal memperbarui status',
                variant: 'subtle',
            });
        }
    };

    const handleAssignMechanic = async (orderId: string, mechanicId: string) => {
        try {
            await DatabaseService.assignMechanic(orderId, mechanicId);
            toast.show({
                title: 'Sukses',
                description: 'Mekanik berhasil ditugaskan',
                variant: 'subtle',
            });
            loadData();
        } catch (error) {
            toast.show({
                title: 'Error',
                description: 'Gagal menugaskan mekanik',
                variant: 'subtle',
            });
        }
    };

    return (
        <View style={styles.container}>
            <VStack space={4} flex={1}>
                {/* Search and Filter Bar */}
                <WorkshopCard padding="medium">
                    <VStack space={3}>
                        <Input
                            placeholder="Cari pesanan servis..."
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            size="md"
                            InputLeftElement={
                                <Icon
                                    as={<MaterialIcons name="search" />}
                                    size={5}
                                    ml={3}
                                    color={WorkshopColors.text}
                                />
                            }
                        />

                        <Select
                            selectedValue={selectedStatus}
                            minWidth="200"
                            accessibilityLabel="Pilih Status"
                            placeholder="Semua Status"
                            onValueChange={setSelectedStatus}
                            _selectedItem={{
                                bg: WorkshopColors.primary,
                                endIcon: <Icon as={<MaterialIcons name="check" />} size={5} />,
                            }}
                        >
                            <Select.Item label="Semua Status" value="" />
                            <Select.Item label="Baru" value="new" />
                            <Select.Item label="Diproses" value="in_progress" />
                            <Select.Item label="Menunggu Suku Cadang" value="waiting_parts" />
                            <Select.Item label="Selesai" value="completed" />
                            <Select.Item label="Diambil" value="picked_up" />
                        </Select>
                    </VStack>
                </WorkshopCard>

                {/* Service Orders List */}
                <ScrollView style={styles.scrollView}>
                    <VStack space={3}>
                        {filteredOrders.map(order => {
                            const customer = getCustomerById(order.customerId);
                            const motorcycle = getMotorcycleById(order.motorcycleId);
                            const mechanic = order.mechanicId ? getMechanicById(order.mechanicId) : null;

                            return (
                                <WorkshopCard key={order.id} padding="medium">
                                    <VStack space={3}>
                                        {/* Header */}
                                        <HStack justifyContent="space-between" alignItems="center">
                                            <VStack flex={1}>
                                                <Text fontSize="lg" fontWeight="bold" color={WorkshopColors.text}>
                                                    {order.soNumber}
                                                </Text>
                                                <Text fontSize="sm" color={WorkshopColors.text}>
                                                    {new Date(order.createdAt).toLocaleDateString('id-ID')}
                                                </Text>
                                            </VStack>
                                            <Badge colorScheme={order.status === 'new' ? 'info' :
                                                order.status === 'in_progress' ? 'warning' :
                                                    order.status === 'waiting_parts' ? 'accent' :
                                                        order.status === 'completed' ? 'success' : 'secondary'}>
                                                {getStatusLabel(order.status)}
                                            </Badge>
                                        </HStack>

                                        <Divider />

                                        {/* Customer & Motorcycle Info */}
                                        <VStack space={2}>
                                            <HStack alignItems="center">
                                                <Icon as={<MaterialIcons name="person" />} size={4} color={WorkshopColors.text} mr={2} />
                                                <Text fontSize="sm" color={WorkshopColors.text}>
                                                    {customer?.name}
                                                </Text>
                                            </HStack>
                                            <HStack alignItems="center">
                                                <Icon as={<MaterialIcons name="motorcycle" />} size={4} color={WorkshopColors.text} mr={2} />
                                                <Text fontSize="sm" color={WorkshopColors.text}>
                                                    {motorcycle?.brand} {motorcycle?.model} ({motorcycle?.licensePlate})
                                                </Text>
                                            </HStack>
                                            {mechanic && (
                                                <HStack alignItems="center">
                                                    <Icon as={<MaterialIcons name="build" />} size={4} color={WorkshopColors.text} mr={2} />
                                                    <Text fontSize="sm" color={WorkshopColors.text}>
                                                        Mekanik: {mechanic.fullName}
                                                    </Text>
                                                </HStack>
                                            )}
                                        </VStack>

                                        {/* Complaint */}
                                        <Box bg={WorkshopColors.background} p={3} borderRadius={8}>
                                            <Text fontSize="sm" color={WorkshopColors.text} fontWeight="medium">
                                                Keluhan:
                                            </Text>
                                            <Text fontSize="sm" color={WorkshopColors.text}>
                                                {order.complaint}
                                            </Text>
                                        </Box>

                                        {/* Service Type */}
                                        {order.serviceType && (
                                            <Text fontSize="sm" color={WorkshopColors.text}>
                                                Jenis Servis: {order.serviceType}
                                            </Text>
                                        )}

                                        {/* Estimated Info */}
                                        {/* Estimated Info - commented out for now */}
                                        {/* {(order.estimatedCost || order.estimatedCompletion) && (
                                            <VStack space={1}>
                                                {order.estimatedCost && (
                                                    <Text fontSize="sm" color={WorkshopColors.text}>
                                                        Estimasi Biaya: Rp {order.estimatedCost.toLocaleString()}
                                                    </Text>
                                                )}
                                                {order.estimatedCompletion && (
                                                    <Text fontSize="sm" color={WorkshopColors.text}>
                                                        Estimasi Selesai: {new Date(order.estimatedCompletion).toLocaleDateString('id-ID')}
                                                    </Text>
                                                )}
                                            </VStack>
                                        )} */}

                                        {/* Action Buttons */}
                                        <HStack space={2} justifyContent="flex-end">
                                            <WorkshopButton
                                                size="small"
                                                variant="outline"
                                                title="Edit"
                                                onPress={() => handleEditOrder(order)}
                                            />

                                            {order.status === 'new' && (
                                                <>
                                                    <WorkshopButton
                                                        size="small"
                                                        title="Proses"
                                                        onPress={() => handleUpdateStatus(order.id, 'in_progress')}
                                                    />
                                                    <Select
                                                        selectedValue={orderMechanicId}
                                                        minWidth="120"
                                                        accessibilityLabel="Pilih Mekanik"
                                                        placeholder="Tugaskan"
                                                        onValueChange={(mechanicId) => handleAssignMechanic(order.id, mechanicId)}
                                                        _selectedItem={{
                                                            bg: WorkshopColors.primary,
                                                            endIcon: <Icon as={<MaterialIcons name="check" />} size={5} />,
                                                        }}
                                                    >
                                                        {mechanics.map(mechanic => (
                                                            <Select.Item
                                                                key={mechanic.id}
                                                                label={mechanic.fullName}
                                                                value={mechanic.id}
                                                            />
                                                        ))}
                                                    </Select>
                                                </>
                                            )}

                                            {order.status === 'in_progress' && (
                                                <>
                                                    <WorkshopButton
                                                        size="small"
                                                        title="Tunggu Suku Cadang"
                                                        onPress={() => handleUpdateStatus(order.id, 'waiting_parts')}
                                                    />
                                                    <WorkshopButton
                                                        size="small"
                                                        title="Selesai"
                                                        onPress={() => handleUpdateStatus(order.id, 'completed')}
                                                    />
                                                </>
                                            )}

                                            {order.status === 'waiting_parts' && (
                                                <WorkshopButton
                                                    size="small"
                                                    title="Suku Cadang Tersedia"
                                                    onPress={() => handleUpdateStatus(order.id, 'in_progress')}
                                                />
                                            )}

                                            {order.status === 'completed' && (
                                                <WorkshopButton
                                                    size="small"
                                                    title="Diambil"
                                                    onPress={() => handleUpdateStatus(order.id, 'picked_up')}
                                                />
                                            )}
                                        </HStack>
                                    </VStack>
                                </WorkshopCard>
                            );
                        })}

                        {filteredOrders.length === 0 && (
                            <WorkshopCard padding="medium">
                                <Text textAlign="center" color={WorkshopColors.text}>
                                    {searchQuery || selectedStatus
                                        ? 'Tidak ada pesanan servis yang cocok'
                                        : 'Belum ada pesanan servis'}
                                </Text>
                            </WorkshopCard>
                        )}
                    </VStack>
                </ScrollView>
            </VStack>

            {/* Add Order FAB */}
            <Fab
                placement="bottom-right"
                size="lg"
                renderInPortal={false}
                icon={<Icon as={<MaterialIcons name="add" />} size={6} color="white" />}
                onPress={handleAddOrder}
                bg={WorkshopColors.primary}
            />

            {/* Order Modal */}
            <Modal isOpen={showOrderModal} onClose={() => setShowOrderModal(false)} size="lg">
                <Modal.Content>
                    <Modal.CloseButton />
                    <Modal.Header>
                        {selectedOrder ? 'Edit Pesanan Servis' : 'Buat Pesanan Servis Baru'}
                    </Modal.Header>
                    <Modal.Body>
                        <VStack space={4}>
                            <FormControl isRequired>
                                <FormControl.Label>Pelanggan</FormControl.Label>
                                <Select
                                    selectedValue={orderCustomerId}
                                    minWidth="200"
                                    accessibilityLabel="Pilih Pelanggan"
                                    placeholder="Pilih pelanggan"
                                    onValueChange={setOrderCustomerId}
                                    _selectedItem={{
                                        bg: WorkshopColors.primary,
                                        endIcon: <Icon as={<MaterialIcons name="check" />} size={5} />,
                                    }}
                                >
                                    {customers.map(customer => (
                                        <Select.Item
                                            key={customer.id}
                                            label={`${customer.name} - ${customer.phone}`}
                                            value={customer.id}
                                        />
                                    ))}
                                </Select>
                            </FormControl>

                            <FormControl isRequired>
                                <FormControl.Label>Motor</FormControl.Label>
                                <Select
                                    selectedValue={orderMotorcycleId}
                                    minWidth="200"
                                    accessibilityLabel="Pilih Motor"
                                    placeholder="Pilih motor"
                                    onValueChange={setOrderMotorcycleId}
                                    _selectedItem={{
                                        bg: WorkshopColors.primary,
                                        endIcon: <Icon as={<MaterialIcons name="check" />} size={5} />,
                                    }}
                                    isDisabled={!orderCustomerId}
                                >
                                    {getCustomerMotorcycles(orderCustomerId).map(motorcycle => (
                                        <Select.Item
                                            key={motorcycle.id}
                                            label={`${motorcycle.brand} ${motorcycle.model} (${motorcycle.licensePlate})`}
                                            value={motorcycle.id}
                                        />
                                    ))}
                                </Select>
                            </FormControl>

                            <FormControl isRequired>
                                <FormControl.Label>Keluhan</FormControl.Label>
                                <Input
                                    value={orderComplaint}
                                    onChangeText={setOrderComplaint}
                                    placeholder="Deskripsikan keluhan motor"
                                    multiline
                                    numberOfLines={3}
                                />
                            </FormControl>

                            <FormControl>
                                <FormControl.Label>Jenis Servis</FormControl.Label>
                                <Input
                                    value={orderServiceType}
                                    onChangeText={setOrderServiceType}
                                    placeholder="Contoh: Servis Berkala, Ganti Oli"
                                />
                            </FormControl>

                            <FormControl>
                                <FormControl.Label>Tugaskan ke Mekanik</FormControl.Label>
                                <Select
                                    selectedValue={orderMechanicId}
                                    minWidth="200"
                                    accessibilityLabel="Pilih Mekanik"
                                    placeholder="Pilih mekanik (opsional)"
                                    onValueChange={setOrderMechanicId}
                                    _selectedItem={{
                                        bg: WorkshopColors.primary,
                                        endIcon: <Icon as={<MaterialIcons name="check" />} size={5} />,
                                    }}
                                >
                                    <Select.Item label="Belum Ditugaskan" value="" />
                                    {mechanics.map(mechanic => (
                                        <Select.Item
                                            key={mechanic.id}
                                            label={mechanic.fullName}
                                            value={mechanic.id}
                                        />
                                    ))}
                                </Select>
                            </FormControl>

                            <HStack space={3}>
                                <FormControl flex={1}>
                                    <FormControl.Label>Estimasi Biaya</FormControl.Label>
                                    <Input
                                        value={orderEstimatedCost}
                                        onChangeText={setOrderEstimatedCost}
                                        placeholder="0"
                                        keyboardType="numeric"
                                    />
                                </FormControl>

                                <FormControl flex={1}>
                                    <FormControl.Label>Estimasi Selesai</FormControl.Label>
                                    <Input
                                        value={orderEstimatedCompletion}
                                        onChangeText={setOrderEstimatedCompletion}
                                        placeholder="YYYY-MM-DD"
                                    />
                                </FormControl>
                            </HStack>
                        </VStack>
                    </Modal.Body>
                    <Modal.Footer>
                        <HStack space={2}>
                            <Button
                                variant="ghost"
                                onPress={() => setShowOrderModal(false)}
                            >
                                Batal
                            </Button>
                            <WorkshopButton title="Simpan" onPress={handleSaveOrder} />
                        </HStack>
                    </Modal.Footer>
                </Modal.Content>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: WorkshopColors.background,
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: Spacing.lg,
    },
});