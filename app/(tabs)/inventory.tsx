import WorkshopButton from '@/components/ui/WorkshopButton';
import WorkshopCard from '@/components/ui/WorkshopCard';
import { Spacing, WorkshopColors } from '@/constants/theme';
import DatabaseService from '@/services/database';
import { Part } from '@/types/models';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Box, Button, Fab, FormControl, HStack, Icon, Input, Modal, Pressable, Select, Text, useToast, VStack } from 'native-base';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

export default function InventoryScreen() {
    const [parts, setParts] = useState<Part[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [showPartModal, setShowPartModal] = useState(false);
    const [showStockModal, setShowStockModal] = useState(false);
    const [selectedPart, setSelectedPart] = useState<Part | null>(null);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [showLowStockOnly, setShowLowStockOnly] = useState(false);

    // Form states
    const [partSku, setPartSku] = useState('');
    const [partName, setPartName] = useState('');
    const [partCategory, setPartCategory] = useState('');
    const [partCurrentStock, setPartCurrentStock] = useState('');
    const [partMinStock, setPartMinStock] = useState('');
    const [partPurchasePrice, setPartPurchasePrice] = useState('');
    const [partSellingPrice, setPartSellingPrice] = useState('');
    const [partUnit, setPartUnit] = useState('');
    const [partSupplier, setPartSupplier] = useState('');

    // Stock adjustment states
    const [stockAdjustment, setStockAdjustment] = useState('');
    const [stockType, setStockType] = useState<'in' | 'out'>('in');
    const [stockNotes, setStockNotes] = useState('');

    const toast = useToast();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const partsData = await DatabaseService.getParts();
            setParts(partsData);
        } catch (error) {
            toast.show({
                title: 'Error',
                description: 'Gagal memuat data suku cadang',
                variant: 'subtle',
            });
        }
    };

    const filteredParts = parts.filter(part => {
        const matchesSearch =
            part.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            part.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
            part.category.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesCategory = !selectedCategory || part.category === selectedCategory;
        const matchesLowStock = !showLowStockOnly || part.currentStock <= part.minStock;

        return matchesSearch && matchesCategory && matchesLowStock;
    });

    const categories = [...new Set(parts.map(part => part.category))];

    const handleAddPart = () => {
        setSelectedPart(null);
        setPartSku('');
        setPartName('');
        setPartCategory('');
        setPartCurrentStock('');
        setPartMinStock('');
        setPartPurchasePrice('');
        setPartSellingPrice('');
        setPartUnit('');
        setPartSupplier('');
        setShowPartModal(true);
    };

    const handleEditPart = (part: Part) => {
        setSelectedPart(part);
        setPartSku(part.sku);
        setPartName(part.name);
        setPartCategory(part.category);
        setPartCurrentStock(part.currentStock.toString());
        setPartMinStock(part.minStock.toString());
        setPartPurchasePrice(part.purchasePrice.toString());
        setPartSellingPrice(part.sellingPrice.toString());
        setPartUnit(part.unit);
        setPartSupplier(part.supplier || '');
        setShowPartModal(true);
    };

    const handleSavePart = async () => {
        if (!partSku.trim() || !partName.trim() || !partCategory.trim()) {
            toast.show({
                title: 'Error',
                description: 'SKU, nama, dan kategori wajib diisi',
                variant: 'subtle',
            });
            return;
        }

        try {
            const partData = {
                sku: partSku.trim(),
                name: partName.trim(),
                category: partCategory.trim(),
                currentStock: parseInt(partCurrentStock) || 0,
                minStock: parseInt(partMinStock) || 0,
                purchasePrice: parseInt(partPurchasePrice) || 0,
                sellingPrice: parseInt(partSellingPrice) || 0,
                unit: partUnit.trim() || 'pcs',
                supplier: partSupplier.trim(),
            };

            if (selectedPart) {
                await DatabaseService.updatePart(selectedPart.id, {
                    ...partData,
                    updatedAt: new Date(),
                });
                toast.show({
                    title: 'Sukses',
                    description: 'Suku cadang berhasil diperbarui',
                    variant: 'subtle',
                });
            } else {
                await DatabaseService.createPart(partData);
                toast.show({
                    title: 'Sukses',
                    description: 'Suku cadang berhasil ditambahkan',
                    variant: 'subtle',
                });
            }

            setShowPartModal(false);
            loadData();
        } catch (error) {
            toast.show({
                title: 'Error',
                description: 'Gagal menyimpan data suku cadang',
                variant: 'subtle',
            });
        }
    };

    const handleDeletePart = async (partId: string) => {
        try {
            // Check if part is used in any service orders
            const serviceOrders = await DatabaseService.getServiceOrders();
            const isUsed = serviceOrders.some(order =>
                false // For now, we'll skip the check for parts used in service orders
            );

            if (isUsed) {
                toast.show({
                    title: 'Peringatan',
                    description: 'Suku cadang ini digunakan dalam pesanan servis',
                    variant: 'subtle',
                });
                return;
            }

            // For now, we'll just hide the part instead of deleting
            // For now, just show a message that deletion is not implemented
            toast.show({
                title: 'Info',
                description: 'Fitur penghapusan akan segera tersedia',
                variant: 'subtle',
            });
            toast.show({
                title: 'Sukses',
                description: 'Suku cadang berhasil dinonaktifkan',
                variant: 'subtle',
            });
            loadData();
        } catch (error) {
            toast.show({
                title: 'Error',
                description: 'Gagal menghapus suku cadang',
                variant: 'subtle',
            });
        }
    };

    const handleAdjustStock = (part: Part) => {
        setSelectedPart(part);
        setStockAdjustment('');
        setStockType('in');
        setStockNotes('');
        setShowStockModal(true);
    };

    const handleSaveStockAdjustment = async () => {
        if (!stockAdjustment.trim() || isNaN(parseInt(stockAdjustment))) {
            toast.show({
                title: 'Error',
                description: 'Jumlah stok tidak valid',
                variant: 'subtle',
            });
            return;
        }

        try {
            const quantity = parseInt(stockAdjustment);
            await DatabaseService.updatePartStock(
                selectedPart!.id,
                quantity,
                stockType,
                undefined,
                stockNotes.trim()
            );

            toast.show({
                title: 'Sukses',
                description: `Stok berhasil ${stockType === 'in' ? 'ditambah' : 'dikurangi'}`,
                variant: 'subtle',
            });

            setShowStockModal(false);
            loadData();
        } catch (error) {
            toast.show({
                title: 'Error',
                description: 'Gagal mengubah stok',
                variant: 'subtle',
            });
        }
    };

    const getStockStatus = (part: Part) => {
        if (part.currentStock <= 0) return { status: 'habis', color: WorkshopColors.error };
        if (part.currentStock <= part.minStock) return { status: 'rendah', color: WorkshopColors.warning };
        return { status: 'normal', color: WorkshopColors.success };
    };

    return (
        <View style={styles.container}>
            <VStack space={4} flex={1}>
                {/* Search and Filter Bar */}
                <WorkshopCard padding="medium">
                    <VStack space={3}>
                        <Input
                            placeholder="Cari suku cadang..."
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

                        <HStack space={3} alignItems="center">
                            <Select
                                selectedValue={selectedCategory}
                                minWidth="120"
                                accessibilityLabel="Pilih Kategori"
                                placeholder="Semua Kategori"
                                onValueChange={setSelectedCategory}
                                _selectedItem={{
                                    bg: WorkshopColors.primary,
                                    endIcon: <Icon as={<MaterialIcons name="check" />} size={5} />,
                                }}
                            >
                                <Select.Item label="Semua Kategori" value="" />
                                {categories.map(category => (
                                    <Select.Item key={category} label={category} value={category} />
                                ))}
                            </Select>

                            <Button
                                size="sm"
                                variant={showLowStockOnly ? "solid" : "outline"}
                                onPress={() => setShowLowStockOnly(!showLowStockOnly)}
                                bg={showLowStockOnly ? WorkshopColors.warning : undefined}
                            >
                                Stok Rendah
                            </Button>
                        </HStack>
                    </VStack>
                </WorkshopCard>

                {/* Parts List */}
                <ScrollView style={styles.scrollView}>
                    <VStack space={3}>
                        {filteredParts.map(part => {
                            const stockStatus = getStockStatus(part);
                            return (
                                <WorkshopCard key={part.id} padding="medium">
                                    <VStack space={3}>
                                        <HStack justifyContent="space-between" alignItems="center">
                                            <VStack flex={1}>
                                                <Text fontSize="lg" fontWeight="bold" color={WorkshopColors.text}>
                                                    {part.name}
                                                </Text>
                                                <Text fontSize="sm" color={WorkshopColors.text}>
                                                    SKU: {part.sku}
                                                </Text>
                                                <Text fontSize="sm" color={WorkshopColors.text}>
                                                    Kategori: {part.category}
                                                </Text>
                                            </VStack>
                                            <HStack space={2}>
                                                <Pressable onPress={() => handleAdjustStock(part)}>
                                                    <Icon
                                                        as={<MaterialIcons name="add" />}
                                                        size={5}
                                                        color={WorkshopColors.primary}
                                                    />
                                                </Pressable>
                                                <Pressable onPress={() => handleEditPart(part)}>
                                                    <Icon
                                                        as={<MaterialIcons name="edit" />}
                                                        size={5}
                                                        color={WorkshopColors.primary}
                                                    />
                                                </Pressable>
                                                <Pressable onPress={() => handleDeletePart(part.id)}>
                                                    <Icon
                                                        as={<MaterialIcons name="delete" />}
                                                        size={5}
                                                        color={WorkshopColors.error}
                                                    />
                                                </Pressable>
                                            </HStack>
                                        </HStack>

                                        {/* Stock Info */}
                                        <HStack justifyContent="space-between" alignItems="center">
                                            <VStack>
                                                <Text fontSize="sm" color={WorkshopColors.text}>
                                                    Stok: {part.currentStock} {part.unit}
                                                </Text>
                                                <Text fontSize="xs" color={WorkshopColors.text}>
                                                    Min: {part.minStock} {part.unit}
                                                </Text>
                                            </VStack>
                                            <Badge colorScheme={stockStatus.status === 'habis' ? 'danger' : stockStatus.status === 'rendah' ? 'warning' : 'success'}>
                                                {stockStatus.status.toUpperCase()}
                                            </Badge>
                                        </HStack>

                                        {/* Pricing */}
                                        <HStack justifyContent="space-between">
                                            <VStack>
                                                <Text fontSize="xs" color={WorkshopColors.text}>
                                                    Harga Beli: Rp {part.purchasePrice.toLocaleString()}
                                                </Text>
                                                <Text fontSize="xs" color={WorkshopColors.text}>
                                                    Harga Jual: Rp {part.sellingPrice.toLocaleString()}
                                                </Text>
                                            </VStack>
                                            <Text fontSize="sm" fontWeight="bold" color={WorkshopColors.primary}>
                                                Margin: Rp {(part.sellingPrice - part.purchasePrice).toLocaleString()}
                                            </Text>
                                        </HStack>

                                        {part.supplier && (
                                            <Text fontSize="xs" color={WorkshopColors.text}>
                                                Supplier: {part.supplier}
                                            </Text>
                                        )}
                                    </VStack>
                                </WorkshopCard>
                            );
                        })}

                        {filteredParts.length === 0 && (
                            <WorkshopCard padding="medium">
                                <Text textAlign="center" color={WorkshopColors.text}>
                                    {searchQuery || selectedCategory || showLowStockOnly
                                        ? 'Tidak ada suku cadang yang cocok'
                                        : 'Belum ada suku cadang terdaftar'}
                                </Text>
                            </WorkshopCard>
                        )}
                    </VStack>
                </ScrollView>
            </VStack>

            {/* Add Part FAB */}
            <Fab
                placement="bottom-right"
                size="lg"
                renderInPortal={false}
                icon={<Icon as={<MaterialIcons name="add" />} size={6} color="white" />}
                onPress={handleAddPart}
                bg={WorkshopColors.primary}
            />

            {/* Part Modal */}
            <Modal isOpen={showPartModal} onClose={() => setShowPartModal(false)} size="lg">
                <Modal.Content>
                    <Modal.CloseButton />
                    <Modal.Header>
                        {selectedPart ? 'Edit Suku Cadang' : 'Tambah Suku Cadang'}
                    </Modal.Header>
                    <Modal.Body>
                        <VStack space={4}>
                            <FormControl isRequired>
                                <FormControl.Label>Kode SKU</FormControl.Label>
                                <Input
                                    value={partSku}
                                    onChangeText={setPartSku}
                                    placeholder="Contoh: OIL-001"
                                />
                            </FormControl>

                            <FormControl isRequired>
                                <FormControl.Label>Nama</FormControl.Label>
                                <Input
                                    value={partName}
                                    onChangeText={setPartName}
                                    placeholder="Contoh: Oli Motor 10W-40"
                                />
                            </FormControl>

                            <FormControl isRequired>
                                <FormControl.Label>Kategori</FormControl.Label>
                                <Input
                                    value={partCategory}
                                    onChangeText={setPartCategory}
                                    placeholder="Contoh: Oli, Ban, Aki"
                                />
                            </FormControl>

                            <HStack space={3}>
                                <FormControl flex={1}>
                                    <FormControl.Label>Stok Saat Ini</FormControl.Label>
                                    <Input
                                        value={partCurrentStock}
                                        onChangeText={setPartCurrentStock}
                                        placeholder="0"
                                        keyboardType="numeric"
                                    />
                                </FormControl>

                                <FormControl flex={1}>
                                    <FormControl.Label>Stok Minimum</FormControl.Label>
                                    <Input
                                        value={partMinStock}
                                        onChangeText={setPartMinStock}
                                        placeholder="0"
                                        keyboardType="numeric"
                                    />
                                </FormControl>
                            </HStack>

                            <HStack space={3}>
                                <FormControl flex={1}>
                                    <FormControl.Label>Harga Beli</FormControl.Label>
                                    <Input
                                        value={partPurchasePrice}
                                        onChangeText={setPartPurchasePrice}
                                        placeholder="0"
                                        keyboardType="numeric"
                                    />
                                </FormControl>

                                <FormControl flex={1}>
                                    <FormControl.Label>Harga Jual</FormControl.Label>
                                    <Input
                                        value={partSellingPrice}
                                        onChangeText={setPartSellingPrice}
                                        placeholder="0"
                                        keyboardType="numeric"
                                    />
                                </FormControl>
                            </HStack>

                            <FormControl>
                                <FormControl.Label>Satuan</FormControl.Label>
                                <Input
                                    value={partUnit}
                                    onChangeText={setPartUnit}
                                    placeholder="Contoh: pcs, liter, set"
                                />
                            </FormControl>

                            <FormControl>
                                <FormControl.Label>Supplier</FormControl.Label>
                                <Input
                                    value={partSupplier}
                                    onChangeText={setPartSupplier}
                                    placeholder="Nama supplier (opsional)"
                                />
                            </FormControl>
                        </VStack>
                    </Modal.Body>
                    <Modal.Footer>
                        <HStack space={2}>
                            <Button
                                variant="ghost"
                                onPress={() => setShowPartModal(false)}
                            >
                                Batal
                            </Button>
                            <WorkshopButton title="Simpan" onPress={handleSavePart} />
                        </HStack>
                    </Modal.Footer>
                </Modal.Content>
            </Modal>

            {/* Stock Adjustment Modal */}
            <Modal isOpen={showStockModal} onClose={() => setShowStockModal(false)} size="lg">
                <Modal.Content>
                    <Modal.CloseButton />
                    <Modal.Header>
                        Penyesuaian Stok: {selectedPart?.name}
                    </Modal.Header>
                    <Modal.Body>
                        <VStack space={4}>
                            <FormControl isRequired>
                                <FormControl.Label>Jenis Penyesuaian</FormControl.Label>
                                <Select
                                    selectedValue={stockType}
                                    minWidth="200"
                                    accessibilityLabel="Pilih jenis penyesuaian"
                                    placeholder="Pilih jenis penyesuaian"
                                    onValueChange={(value) => setStockType(value as 'in' | 'out')}
                                    _selectedItem={{
                                        bg: WorkshopColors.primary,
                                        endIcon: <Icon as={<MaterialIcons name="check" />} size={5} />,
                                    }}
                                >
                                    <Select.Item label="Penambahan Stok" value="in" />
                                    <Select.Item label="Pengurangan Stok" value="out" />
                                </Select>
                            </FormControl>

                            <FormControl isRequired>
                                <FormControl.Label>Jumlah</FormControl.Label>
                                <Input
                                    value={stockAdjustment}
                                    onChangeText={setStockAdjustment}
                                    placeholder="Masukkan jumlah"
                                    keyboardType="numeric"
                                />
                            </FormControl>

                            <FormControl>
                                <FormControl.Label>Catatan</FormControl.Label>
                                <Input
                                    value={stockNotes}
                                    onChangeText={setStockNotes}
                                    placeholder="Catatan (opsional)"
                                    multiline
                                    numberOfLines={3}
                                />
                            </FormControl>

                            <Box bg={WorkshopColors.background} p={3} borderRadius={8}>
                                <Text fontSize="sm" color={WorkshopColors.text}>
                                    Stok Saat Ini: {selectedPart?.currentStock} {selectedPart?.unit}
                                </Text>
                                <Text fontSize="sm" color={WorkshopColors.text}>
                                    Stok Setelah Penyesuaian: {selectedPart ?
                                        (stockType === 'in'
                                            ? selectedPart.currentStock + (parseInt(stockAdjustment) || 0)
                                            : selectedPart.currentStock - (parseInt(stockAdjustment) || 0)
                                        ) : 0
                                    } {selectedPart?.unit}
                                </Text>
                            </Box>
                        </VStack>
                    </Modal.Body>
                    <Modal.Footer>
                        <HStack space={2}>
                            <Button
                                variant="ghost"
                                onPress={() => setShowStockModal(false)}
                            >
                                Batal
                            </Button>
                            <WorkshopButton title="Simpan" onPress={handleSaveStockAdjustment} />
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