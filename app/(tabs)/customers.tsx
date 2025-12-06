import WorkshopButton from '@/components/ui/WorkshopButton';
import WorkshopCard from '@/components/ui/WorkshopCard';
import { Spacing, WorkshopColors } from '@/constants/theme';
import { useDatabase } from '@/contexts/DatabaseContext';
import DatabaseService from '@/services/database';
import { Customer, Motorcycle } from '@/types/models';
import { MaterialIcons } from '@expo/vector-icons';
import { Box, Button, Fab, FormControl, HStack, Icon, Input, Modal, Pressable, Text, useToast, VStack } from 'native-base';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

export default function CustomersScreen() {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [showCustomerModal, setShowCustomerModal] = useState(false);
    const [showMotorcycleModal, setShowMotorcycleModal] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [selectedMotorcycle, setSelectedMotorcycle] = useState<Motorcycle | null>(null);

    // Form states
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [customerAddress, setCustomerAddress] = useState('');

    const [motorcycleBrand, setMotorcycleBrand] = useState('');
    const [motorcycleModel, setMotorcycleModel] = useState('');
    const [motorcycleYear, setMotorcycleYear] = useState('');
    const [motorcyclePlate, setMotorcyclePlate] = useState('');
    const [motorcycleCustomerId, setMotorcycleCustomerId] = useState('');

    const toast = useToast();
    const database = useDatabase();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const customersData = await DatabaseService.getCustomers();
            const motorcyclesData = await DatabaseService.getMotorcyclesByCustomer('');
            setCustomers(customersData);
            setMotorcycles(motorcyclesData);
        } catch (error) {
            toast.show({
                title: 'Error',
                description: 'Gagal memuat data pelanggan',
                variant: 'subtle',
            });
        }
    };

    const filteredCustomers = customers.filter(customer =>
        customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        customer.phone.includes(searchQuery) ||
        customer.email?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleAddCustomer = () => {
        setSelectedCustomer(null);
        setCustomerName('');
        setCustomerPhone('');
        setCustomerEmail('');
        setCustomerAddress('');
        setShowCustomerModal(true);
    };

    const handleEditCustomer = (customer: Customer) => {
        setSelectedCustomer(customer);
        setCustomerName(customer.name);
        setCustomerPhone(customer.phone);
        setCustomerEmail(customer.email || '');
        setCustomerAddress(customer.address || '');
        setShowCustomerModal(true);
    };

    const handleSaveCustomer = async () => {
        if (!customerName.trim() || !customerPhone.trim()) {
            toast.show({
                title: 'Error',
                description: 'Nama dan nomor telepon wajib diisi',
                variant: 'subtle',
            });
            return;
        }

        try {
            const customerData = {
                name: customerName.trim(),
                phone: customerPhone.trim(),
                email: customerEmail.trim(),
                address: customerAddress.trim(),
            };

            if (selectedCustomer) {
                await DatabaseService.updateCustomer(selectedCustomer.id, customerData);
                toast.show({
                    title: 'Sukses',
                    description: 'Pelanggan berhasil diperbarui',
                    variant: 'subtle',
                });
            } else {
                await DatabaseService.createCustomer(customerData);
                toast.show({
                    title: 'Sukses',
                    description: 'Pelanggan berhasil ditambahkan',
                    variant: 'subtle',
                });
            }

            setShowCustomerModal(false);
            loadData();
        } catch (error) {
            toast.show({
                title: 'Error',
                description: 'Gagal menyimpan data pelanggan',
                variant: 'subtle',
            });
        }
    };

    const handleDeleteCustomer = async (customerId: string) => {
        try {
            // Check if customer has motorcycles
            const customerMotorcycles = motorcycles.filter(m => m.customerId === customerId);
            if (customerMotorcycles.length > 0) {
                toast.show({
                    title: 'Peringatan',
                    description: 'Pelanggan memiliki motor yang terdaftar. Hapus motor terlebih dahulu.',
                    variant: 'subtle',
                });
                return;
            }

            await DatabaseService.deleteCustomer(customerId);
            toast.show({
                title: 'Sukses',
                description: 'Pelanggan berhasil dihapus',
                variant: 'subtle',
            });
            loadData();
        } catch (error) {
            toast.show({
                title: 'Error',
                description: 'Gagal menghapus pelanggan',
                variant: 'subtle',
            });
        }
    };

    const handleAddMotorcycle = (customerId: string) => {
        setSelectedMotorcycle(null);
        setMotorcycleCustomerId(customerId);
        setMotorcycleBrand('');
        setMotorcycleModel('');
        setMotorcycleYear('');
        setMotorcyclePlate('');
        setShowMotorcycleModal(true);
    };

    const handleSaveMotorcycle = async () => {
        if (!motorcycleBrand.trim() || !motorcycleModel.trim() || !motorcyclePlate.trim()) {
            toast.show({
                title: 'Error',
                description: 'Merek, model, dan nomor plat wajib diisi',
                variant: 'subtle',
            });
            return;
        }

        try {
            const motorcycleData = {
                customerId: motorcycleCustomerId,
                brand: motorcycleBrand.trim(),
                model: motorcycleModel.trim(),
                year: parseInt(motorcycleYear) || new Date().getFullYear(),
                plateNumber: motorcyclePlate.trim().toUpperCase(),
            };

            if (selectedMotorcycle) {
                await DatabaseService.updateMotorcycle(selectedMotorcycle.id, motorcycleData);
                toast.show({
                    title: 'Sukses',
                    description: 'Motor berhasil diperbarui',
                    variant: 'subtle',
                });
            } else {
                await DatabaseService.createMotorcycle({
                    customerId: motorcycleCustomerId,
                    brand: motorcycleBrand.trim(),
                    model: motorcycleModel.trim(),
                    year: parseInt(motorcycleYear) || new Date().getFullYear(),
                    licensePlate: motorcyclePlate.trim().toUpperCase(),
                });
                toast.show({
                    title: 'Sukses',
                    description: 'Motor berhasil ditambahkan',
                    variant: 'subtle',
                });
            }

            setShowMotorcycleModal(false);
            loadData();
        } catch (error) {
            toast.show({
                title: 'Error',
                description: 'Gagal menyimpan data motor',
                variant: 'subtle',
            });
        }
    };

    const getCustomerMotorcycles = (customerId: string) => {
        return motorcycles.filter(m => m.customerId === customerId);
    };

    return (
        <View style={styles.container}>
            <VStack space={4} flex={1}>
                {/* Search Bar */}
                <WorkshopCard padding="medium">
                    <Input
                        placeholder="Cari pelanggan..."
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
                </WorkshopCard>

                {/* Customers List */}
                <ScrollView style={styles.scrollView}>
                    <VStack space={3}>
                        {filteredCustomers.map(customer => {
                            const customerMotorcycles = getCustomerMotorcycles(customer.id);
                            return (
                                <WorkshopCard key={customer.id} padding="medium">
                                    <VStack space={3}>
                                        <HStack justifyContent="space-between" alignItems="center">
                                            <VStack flex={1}>
                                                <Text fontSize="lg" fontWeight="bold" color={WorkshopColors.text}>
                                                    {customer.name}
                                                </Text>
                                                <Text fontSize="sm" color={WorkshopColors.text}>
                                                    {customer.phone}
                                                </Text>
                                                {customer.email && (
                                                    <Text fontSize="sm" color={WorkshopColors.text}>
                                                        {customer.email}
                                                    </Text>
                                                )}
                                            </VStack>
                                            <HStack space={2}>
                                                <Pressable onPress={() => handleEditCustomer(customer)}>
                                                    <Icon
                                                        as={<MaterialIcons name="edit" />}
                                                        size={5}
                                                        color={WorkshopColors.primary}
                                                    />
                                                </Pressable>
                                                <Pressable onPress={() => handleDeleteCustomer(customer.id)}>
                                                    <Icon
                                                        as={<MaterialIcons name="delete" />}
                                                        size={5}
                                                        color={WorkshopColors.error}
                                                    />
                                                </Pressable>
                                            </HStack>
                                        </HStack>

                                        {/* Motorcycles Section */}
                                        <VStack space={2}>
                                            <HStack justifyContent="space-between" alignItems="center">
                                                <Text fontSize="md" fontWeight="semibold" color={WorkshopColors.text}>
                                                    Motor ({customerMotorcycles.length})
                                                </Text>
                                                <WorkshopButton
                                                    title="Tambah Motor"
                                                    size="small"
                                                    variant="outline"
                                                    onPress={() => handleAddMotorcycle(customer.id)}
                                                />
                                            </HStack>

                                            {customerMotorcycles.map(motorcycle => (
                                                <Box
                                                    key={motorcycle.id}
                                                    bg={WorkshopColors.background}
                                                    p={3}
                                                    borderRadius={8}
                                                >
                                                    <VStack space={1}>
                                                        <Text fontSize="sm" fontWeight="medium" color={WorkshopColors.text}>
                                                            {motorcycle.brand} {motorcycle.model}
                                                        </Text>
                                                        <Text fontSize="xs" color={WorkshopColors.text}>
                                                            Tahun: {motorcycle.year} | Plat: {motorcycle.licensePlate}
                                                        </Text>
                                                    </VStack>
                                                </Box>
                                            ))}

                                            {customerMotorcycles.length === 0 && (
                                                <Text fontSize="sm" color={WorkshopColors.text} textAlign="center">
                                                    Belum ada motor terdaftar
                                                </Text>
                                            )}
                                        </VStack>
                                    </VStack>
                                </WorkshopCard>
                            );
                        })}

                        {filteredCustomers.length === 0 && (
                            <WorkshopCard padding="medium">
                                <Text textAlign="center" color={WorkshopColors.text}>
                                    {searchQuery ? 'Tidak ada pelanggan yang cocok' : 'Belum ada pelanggan terdaftar'}
                                </Text>
                            </WorkshopCard>
                        )}
                    </VStack>
                </ScrollView>
            </VStack>

            {/* Add Customer FAB */}
            <Fab
                placement="bottom-right"
                size="lg"
                renderInPortal={false}
                icon={<Icon as={<MaterialIcons name="person-add" />} size={6} color="white" />}
                onPress={handleAddCustomer}
                bg={WorkshopColors.primary}
            />

            {/* Customer Modal */}
            <Modal isOpen={showCustomerModal} onClose={() => setShowCustomerModal(false)} size="lg">
                <Modal.Content>
                    <Modal.CloseButton />
                    <Modal.Header>
                        {selectedCustomer ? 'Edit Pelanggan' : 'Tambah Pelanggan'}
                    </Modal.Header>
                    <Modal.Body>
                        <VStack space={4}>
                            <FormControl isRequired>
                                <FormControl.Label>Nama</FormControl.Label>
                                <Input
                                    value={customerName}
                                    onChangeText={setCustomerName}
                                    placeholder="Masukkan nama pelanggan"
                                />
                            </FormControl>

                            <FormControl isRequired>
                                <FormControl.Label>Nomor Telepon</FormControl.Label>
                                <Input
                                    value={customerPhone}
                                    onChangeText={setCustomerPhone}
                                    placeholder="Masukkan nomor telepon"
                                    keyboardType="phone-pad"
                                />
                            </FormControl>

                            <FormControl>
                                <FormControl.Label>Email</FormControl.Label>
                                <Input
                                    value={customerEmail}
                                    onChangeText={setCustomerEmail}
                                    placeholder="Masukkan email (opsional)"
                                    keyboardType="email-address"
                                />
                            </FormControl>

                            <FormControl>
                                <FormControl.Label>Alamat</FormControl.Label>
                                <Input
                                    value={customerAddress}
                                    onChangeText={setCustomerAddress}
                                    placeholder="Masukkan alamat (opsional)"
                                    multiline
                                    numberOfLines={3}
                                />
                            </FormControl>
                        </VStack>
                    </Modal.Body>
                    <Modal.Footer>
                        <HStack space={2}>
                            <Button
                                variant="ghost"
                                onPress={() => setShowCustomerModal(false)}
                            >
                                Batal
                            </Button>
                            <WorkshopButton title="Simpan" onPress={handleSaveCustomer} />
                        </HStack>
                    </Modal.Footer>
                </Modal.Content>
            </Modal>

            {/* Motorcycle Modal */}
            <Modal isOpen={showMotorcycleModal} onClose={() => setShowMotorcycleModal(false)} size="lg">
                <Modal.Content>
                    <Modal.CloseButton />
                    <Modal.Header>
                        {selectedMotorcycle ? 'Edit Motor' : 'Tambah Motor'}
                    </Modal.Header>
                    <Modal.Body>
                        <VStack space={4}>
                            <FormControl isRequired>
                                <FormControl.Label>Merek</FormControl.Label>
                                <Input
                                    value={motorcycleBrand}
                                    onChangeText={setMotorcycleBrand}
                                    placeholder="Contoh: Honda, Yamaha, Suzuki"
                                />
                            </FormControl>

                            <FormControl isRequired>
                                <FormControl.Label>Model</FormControl.Label>
                                <Input
                                    value={motorcycleModel}
                                    onChangeText={setMotorcycleModel}
                                    placeholder="Contoh: Beat, Vario, NMAX"
                                />
                            </FormControl>

                            <FormControl>
                                <FormControl.Label>Tahun</FormControl.Label>
                                <Input
                                    value={motorcycleYear}
                                    onChangeText={setMotorcycleYear}
                                    placeholder="Contoh: 2023"
                                    keyboardType="numeric"
                                />
                            </FormControl>

                            <FormControl isRequired>
                                <FormControl.Label>Nomor Plat</FormControl.Label>
                                <Input
                                    value={motorcyclePlate}
                                    onChangeText={setMotorcyclePlate}
                                    placeholder="Contoh: B 1234 ABC"
                                />
                            </FormControl>
                        </VStack>
                    </Modal.Body>
                    <Modal.Footer>
                        <HStack space={2}>
                            <Button
                                variant="ghost"
                                onPress={() => setShowMotorcycleModal(false)}
                            >
                                Batal
                            </Button>
                            <WorkshopButton title="Simpan" onPress={handleSaveMotorcycle} />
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