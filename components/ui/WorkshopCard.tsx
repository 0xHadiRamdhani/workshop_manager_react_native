import { BorderRadius, Shadows, Spacing, WorkshopColors } from '@/constants/theme';
import React from 'react';
import { View, ViewStyle } from 'react-native';

interface WorkshopCardProps {
    children: React.ReactNode;
    style?: ViewStyle | ViewStyle[];
    variant?: 'default' | 'elevated' | 'outlined';
    padding?: 'none' | 'small' | 'medium' | 'large';
    borderRadius?: 'small' | 'medium' | 'large';
}

export const WorkshopCard: React.FC<WorkshopCardProps> = ({
    children,
    style,
    variant = 'default',
    padding = 'medium',
    borderRadius = 'medium',
}) => {
    const getContainerStyle = (): ViewStyle[] => {
        const baseStyle: ViewStyle = {
            backgroundColor: WorkshopColors.surface,
            overflow: 'hidden',
        };

        const variantStyles: Record<string, ViewStyle> = {
            default: {
                borderWidth: 0,
            },
            elevated: {
                borderWidth: 0,
                ...Shadows.md,
            },
            outlined: {
                borderWidth: 1,
                borderColor: WorkshopColors.border,
            },
        };

        const paddingStyles: Record<string, ViewStyle> = {
            none: {
                padding: 0,
            },
            small: {
                padding: Spacing.sm,
            },
            medium: {
                padding: Spacing.md,
            },
            large: {
                padding: Spacing.lg,
            },
        };

        const borderRadiusStyles: Record<string, ViewStyle> = {
            small: {
                borderRadius: BorderRadius.sm,
            },
            medium: {
                borderRadius: BorderRadius.md,
            },
            large: {
                borderRadius: BorderRadius.lg,
            },
        };

        return [
            baseStyle,
            variantStyles[variant],
            paddingStyles[padding],
            borderRadiusStyles[borderRadius],
            ...(Array.isArray(style) ? style : [style || {}]),
        ];
    };

    return (
        <View style={getContainerStyle()}>
            {children}
        </View>
    );
};

export default WorkshopCard;