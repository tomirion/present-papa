import type { Config } from 'tailwindcss';
import { fontFamily } from 'tailwindcss/defaultTheme';

const config: Config = {
    darkMode: ['class', '[data-theme="dark"]'],
    content: ['./index.html', './src/**/*.{ts,tsx}'],
    theme: {
        container: {
            center: true,
            padding: '1.5rem',
            screens: {
                '2xl': '72rem'
            }
        },
        extend: {
            fontFamily: {
                sans: [
                    'Space Grotesk',
                    'DM Sans',
                    ...fontFamily.sans
                ]
            },
            colors: {
                background: 'hsl(var(--background))',
                foreground: 'hsl(var(--foreground))',
                muted: {
                    DEFAULT: 'hsl(var(--muted))',
                    foreground: 'hsl(var(--muted-foreground))'
                },
                'muted-foreground': 'hsl(var(--muted-foreground))',
                card: {
                    DEFAULT: 'hsl(var(--card))',
                    foreground: 'hsl(var(--card-foreground))'
                },
                'card-foreground': 'hsl(var(--card-foreground))',
                border: 'hsl(var(--border))',
                input: 'hsl(var(--input))',
                ring: 'hsl(var(--ring))',
                accent: {
                    DEFAULT: 'hsl(var(--accent))',
                    foreground: 'hsl(var(--accent-foreground))'
                },
                'accent-foreground': 'hsl(var(--accent-foreground))',
                primary: {
                    DEFAULT: 'hsl(var(--primary))',
                    foreground: 'hsl(var(--primary-foreground))'
                },
                'primary-foreground': 'hsl(var(--primary-foreground))',
                secondary: {
                    DEFAULT: 'hsl(var(--secondary))',
                    foreground: 'hsl(var(--secondary-foreground))'
                },
                'secondary-foreground': 'hsl(var(--secondary-foreground))',
                destructive: {
                    DEFAULT: 'hsl(var(--destructive))',
                    foreground: 'hsl(var(--destructive-foreground))'
                },
                'destructive-foreground': 'hsl(var(--destructive-foreground))',
                sidebar: 'hsl(var(--sidebar))',
                popover: {
                    DEFAULT: 'hsl(var(--popover))',
                    foreground: 'hsl(var(--popover-foreground))'
                },
                chart: {
                    '1': 'hsl(var(--chart-1))',
                    '2': 'hsl(var(--chart-2))',
                    '3': 'hsl(var(--chart-3))',
                    '4': 'hsl(var(--chart-4))',
                    '5': 'hsl(var(--chart-5))'
                }
            },
            borderRadius: {
                lg: 'var(--radius)',
                md: 'calc(var(--radius) - 2px)',
                sm: 'calc(var(--radius) - 4px)'
            },
            boxShadow: {
                panel: '0 25px 70px rgba(3, 6, 15, 0.75)',
                'panel-light': '0 25px 70px rgba(15, 23, 42, 0.08)',
                chip: '0 10px 20px rgba(99, 102, 241, 0.25)',
                pill: '0 4px 12px rgba(15, 23, 42, 0.06)'
            },
            backgroundImage: {
                'app-dark': 'radial-gradient(circle at 18% 18%, rgba(47, 183, 255, 0.14), transparent 55%), radial-gradient(circle at 82% 5%, rgba(255, 180, 92, 0.12), transparent 50%), linear-gradient(165deg, #040a13 0%, #071327 45%, #02060f 100%)',
                'app-light': 'radial-gradient(circle at 20% 20%, rgba(20, 109, 242, 0.12), transparent 60%), radial-gradient(circle at 75% 0%, rgba(15, 155, 166, 0.1), transparent 55%), linear-gradient(140deg, #f8fbff 0%, #eef3fb 65%, #edf7f9 100%)'
            }
        }
    },
    plugins: [require('tailwindcss-animate')]
};

export default config;
