export default {
    displayName: 'api',
    preset: '../../jest.preset.js',
    testEnvironment: 'node',
    transform: {
        '^.+\\.[tj]s$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }],
    },
    moduleFileExtensions: ['ts', 'js', 'html'],
    coverageDirectory: '../coverage/apps/api',
    moduleNameMapper: {
        '^@secure-task-manager-app/auth$': '<rootDir>/../../libs/auth/src/index.ts',
        '^@secure-task-manager-app/data$': '<rootDir>/../../libs/data/src/index.ts',
    },
    transformIgnorePatterns: ['node_modules/(?!(uuid)/)'],
};
