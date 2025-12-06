import { BorderRadius, Spacing, WorkshopColors } from '@/constants/theme';
import React from 'react';
import { ActivityIndicator, Text, TextStyle, TouchableOpacity, TouchableOpacityProps, ViewStyle } from 'react-native';

interface WorkshopButtonProps extends TouchableOpacityProps {
    title: string;
    variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'outline';
    size?: 'small' | 'medium' | 'large';
    loading?: boolean;
    disabled?: boolean;
    icon?: React.ReactNode;
    textStyle?: TextStyle;
    containerStyle?: ViewStyle;
}

export const WorkshopButton: React.FC<WorkshopButtonProps> = ({
    title,
    variant = 'primary',
    size = 'medium',
    loading = false,
    disabled = false,
    icon,
    textStyle,
    containerStyle,
    ...props
}) => {
    const getButtonStyle = (): ViewStyle[] => {
        const baseStyle: ViewStyle = {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: BorderRadius.md,
            paddingHorizontal: Spacing.md,
            opacity: disabled || loading ? 0.6 : 1,
        };

        const sizeStyles: Record<string, ViewStyle> = {
            small: {
                height: 36,
                paddingHorizontal: Spacing.sm,
            },
            medium: {
                height: 48,
                paddingHorizontal: Spacing.md,
            },
            large: {
                height: 56,
                paddingHorizontal: Spacing.lg,
            },
        };

        const variantStyles: Record<string, ViewStyle> = {
            primary: {
                backgroundColor: WorkshopColors.primary,
                borderWidth: 0,
            },
            secondary: {
                backgroundColor: WorkshopColors.secondary,
                borderWidth: 0,
            },
            success: {
                backgroundColor: WorkshopColors.success,
                borderWidth: 0,
            },
            warning: {
                backgroundColor: WorkshopColors.warning,
                borderWidth: 0,
            },
            error: {
                backgroundColor: WorkshopColors.error,
                borderWidth: 0,
            },
            outline: {
                backgroundColor: 'transparent',
                borderWidth: 2,
                borderColor: WorkshopColors.primary,
            },
        };

        return [
            baseStyle,
            sizeStyles[size],
            variantStyles[variant],
            containerStyle || {},
        ];
    };

    const getTextStyle = (): TextStyle[] => {
        const baseStyle: TextStyle = {
            fontSize: size === 'small' ? 14 : size === 'large' ? 18 : 16,
            fontWeight: '600',
            textAlign: 'center',
        };

        const variantStyles: Record<string, TextStyle> = {
            primary: {
                color: '#FFFFFF',
            },
            secondary: {
                color: '#FFFFFF',
            },
            success: {
                color: '#FFFFFF',
            },
            warning: {
                color: '#FFFFFF',
            },
            error: {
                color: '#FFFFFF',
            },
            outline: {
                color: WorkshopColors.primary,
            },
        };

        return [baseStyle, variantStyles[variant], textStyle || {}];
    };

    return (
        <TouchableOpacity
            style={getButtonStyle()}
            disabled={disabled || loading}
            activeOpacity={0.8}
            {...props}
        >
            {loading && (
                <ActivityIndicator
                    size="small"
                    color={variant === 'outline' ? WorkshopColors.primary : '#FFFFFF'}
                    style={{ marginRight: Spacing.sm }}
                />
            )}
            {icon && !loading && <>{icon}</>}
            <Text style={getTextStyle()}>{title}</Text>
        </TouchableOpacity>
    );
};

export default WorkshopButton;