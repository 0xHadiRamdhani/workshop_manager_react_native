import WorkshopButton from '@/components/ui/WorkshopButton';
import WorkshopCard from '@/components/ui/WorkshopCard';
import { Spacing, WorkshopColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Box, Button, FormControl, HStack, Icon, Input, Modal, Text, useToast, VStack } from 'native-base';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

export default function ProfileScreen() {
    const { user, logout } = useAuth();
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const toast = useToast();

    const handleLogout = async () => {
        try {
            await logout();
            toast.show({
                title: 'Sukses',
                description: 'Berhasil logout',
                variant: 'subtle',
            });
        } catch (error) {
            toast.show({
                title: 'Error',
                description: 'Gagal logout',
                variant: 'subtle',
            });
        }
    };

    const handleChangePassword = async () => {
        if (!currentPassword || !newPassword || !confirmPassword) {
            toast.show({
                title: 'Error',
                description: 'Semua field wajib diisi',
                variant: 'subtle',
            });
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.show({
                title: 'Error',
                description: 'Password baru tidak cocok',
                variant: 'subtle',
            });
            return;
        }

        if (newPassword.length < 6) {
            toast.show({
                title: 'Error',
                description: 'Password minimal 6 karakter',
                variant: 'subtle',
            });
            return;
        }

        try {
            // For demo purposes, we'll just show success
            // In a real app, this would call an API to change password
            toast.show({
                title: 'Sukses',
                description: 'Password berhasil diubah',
                variant: 'subtle',
            });
            setShowPasswordModal(false);
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error) {
            toast.show({
                title: 'Error',
                description: 'Gagal mengubah password',
                variant: 'subtle',
            });
        }
    };

    if (!user) {
        return (
            <View style={styles.container}>
                <WorkshopCard padding="medium">
                    <Text textAlign="center" color={WorkshopColors.text}>
                        Loading...
                    </Text>
                </WorkshopCard>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <ScrollView>
                <VStack space={4} p={Spacing.lg}>
                    {/* User Info Card */}
                    <WorkshopCard padding="medium">
                        <VStack space={4} alignItems="center">
                            <Box
                                bg={WorkshopColors.primary}
                                w={80}
                                h={80}
                                borderRadius={40}
                                justifyContent="center"
                                alignItems="center"
                            >
                                <Text fontSize="2xl" fontWeight="bold" color="white">
                                    {user.fullName.charAt(0).toUpperCase()}
                                </Text>
                            </Box>

                            <VStack space={2} alignItems="center">
                                <Text fontSize="xl" fontWeight="bold" color={WorkshopColors.text}>
                                    {user.fullName}
                                </Text>
                                <Text fontSize="md" color={WorkshopColors.text}>
                                    {user.username}
                                </Text>
                                <Badge
                                    colorScheme={user.role === 'admin' ? 'danger' : 'info'}
                                    variant="subtle"
                                >
                                    {user.role === 'admin' ? 'Administrator' : 'Mekanik'}
                                </Badge>
                            </VStack>
                        </VStack>
                    </WorkshopCard>

                    {/* Contact Info */}
                    <WorkshopCard padding="medium">
                        <VStack space={3}>
                            <Text fontSize="lg" fontWeight="bold" color={WorkshopColors.text}>
                                Informasi Kontak
                            </Text>

                            <HStack alignItems="center" space={3}>
                                <Icon as={<MaterialIcons name="email" />} size={5} color={WorkshopColors.primary} />
                                <VStack>
                                    <Text fontSize="sm" color={WorkshopColors.text} fontWeight="medium">
                                        Email
                                    </Text>
                                    <Text fontSize="sm" color={WorkshopColors.text}>
                                        {user.email}
                                    </Text>
                                </VStack>
                            </HStack>

                            <HStack alignItems="center" space={3}>
                                <Icon as={<MaterialIcons name="phone" />} size={5} color={WorkshopColors.primary} />
                                <VStack>
                                    <Text fontSize="sm" color={WorkshopColors.text} fontWeight="medium">
                                        Telepon
                                    </Text>
                                    <Text fontSize="sm" color={WorkshopColors.text}>
                                        {user.phone}
                                    </Text>
                                </VStack>
                            </HStack>

                            <HStack alignItems="center" space={3}>
                                <Icon as={<MaterialIcons name="schedule" />} size={5} color={WorkshopColors.primary} />
                                <VStack>
                                    <Text fontSize="sm" color={WorkshopColors.text} fontWeight="medium">
                                        Bergabung
                                    </Text>
                                    <Text fontSize="sm" color={WorkshopColors.text}>
                                        {new Date(user.createdAt).toLocaleDateString('id-ID')}
                                    </Text>
                                </VStack>
                            </HStack>
                        </VStack>
                    </WorkshopCard>

                    {/* Account Status */}
                    <WorkshopCard padding="medium">
                        <VStack space={3}>
                            <Text fontSize="lg" fontWeight="bold" color={WorkshopColors.text}>
                                Status Akun
                            </Text>

                            <HStack justifyContent="space-between" alignItems="center">
                                <VStack>
                                    <Text fontSize="sm" color={WorkshopColors.text} fontWeight="medium">
                                        Status
                                    </Text>
                                    <Text fontSize="sm" color={user.isActive ? WorkshopColors.success : WorkshopColors.error}>
                                        {user.isActive ? 'Aktif' : 'Non-Aktif'}
                                    </Text>
                                </VStack>
                                <Badge
                                    colorScheme={user.isActive ? 'success' : 'danger'}
                                    variant="subtle"
                                >
                                    {user.isActive ? '✓' : '✗'}
                                </Badge>
                            </HStack>

                            <Text fontSize="xs" color={WorkshopColors.text}>
                                Terakhir diperbarui: {new Date(user.updatedAt).toLocaleDateString('id-ID')}
                            </Text>
                        </VStack>
                    </WorkshopCard>

                    {/* Action Buttons */}
                    <VStack space={3}>
                        <WorkshopButton
                            title="Ubah Password"
                            variant="outline"
                            onPress={() => setShowPasswordModal(true)}
                        />

                        <WorkshopButton
                            title="Logout"
                            onPress={handleLogout}
                            variant="error"
                        />
                    </VStack>
                </VStack>
            </ScrollView>

            {/* Change Password Modal */}
            <Modal isOpen={showPasswordModal} onClose={() => setShowPasswordModal(false)} size="lg">
                <Modal.Content>
                    <Modal.CloseButton />
                    <Modal.Header>
                        Ubah Password
                    </Modal.Header>
                    <Modal.Body>
                        <VStack space={4}>
                            <FormControl isRequired>
                                <FormControl.Label>Password Saat Ini</FormControl.Label>
                                <Input
                                    value={currentPassword}
                                    onChangeText={setCurrentPassword}
                                    placeholder="Masukkan password saat ini"
                                    type="password"
                                />
                            </FormControl>

                            <FormControl isRequired>
                                <FormControl.Label>Password Baru</FormControl.Label>
                                <Input
                                    value={newPassword}
                                    onChangeText={setNewPassword}
                                    placeholder="Masukkan password baru"
                                    type="password"
                                />
                            </FormControl>

                            <FormControl isRequired>
                                <FormControl.Label>Konfirmasi Password Baru</FormControl.Label>
                                <Input
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    placeholder="Konfirmasi password baru"
                                    type="password"
                                />
                            </FormControl>
                        </VStack>
                    </Modal.Body>
                    <Modal.Footer>
                        <HStack space={2}>
                            <Button
                                variant="ghost"
                                onPress={() => setShowPasswordModal(false)}
                            >
                                Batal
                            </Button>
                            <WorkshopButton title="Simpan" onPress={handleChangePassword} />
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
});