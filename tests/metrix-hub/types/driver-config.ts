// ==========================================
// Shared Types & Generic Wrappers
// ==========================================

export type DriverType =
    "IEC61850" | "MODBUS" | "MSSQL" | "MYSQL" | "OPC_UA" | "POSTGRES";

export interface DriverPriority {
    highest?: number;
    higher?: number;
    high?: number;
    normal?: number;
}

export interface DriverTimeouts {
    connectionTimeout?: number;
    requestTimeout?: number;
}

export interface BaseProtocolBasicSettings {
    connectionName: string;
    pollingMode?: string;
    pollingRate?: number;
    priority?: DriverPriority;
}

export interface DriverSettings<TBasic, TAdvance = undefined> {
    basicSettings?: Partial<TBasic>;
    advanceSettings?: Partial<TAdvance>;
}

export interface DriverSqlSettings<TConnection> {
    connectionSettings?: Partial<TConnection>;
}

// ==========================================
// IEC 61850 Settings
// ==========================================

export interface DriverIecBasicSettings extends BaseProtocolBasicSettings {
    host: string;
    port: number;
    maxUrcb?: number;
    preConfiguredScl?: boolean;
    iedAddressRedundant?: string;
    mmsPortRedundant?: string;
}

export interface DriverOsi {
    // localTsel?: number;
    // remoteTsel?: number;
    callingApTitle?: string;
    callingAeQualifier?: number;
    calledApTitle?: string;
    calledAeQualifier?: number;
    noMms?: boolean;
}

export interface DriverTlsTransport {
    enableTls?: boolean;
    tlsCertificates?: string;
    tlsClientPrivateCert?: string;
    serverCert?: string;
    peerCertSubject?: string;
    tlsPolicies?: boolean;
    minimalTlsVersion?: string;
    tls12Ciphers?: string;
    tls13Ciphers?: string;
}

export interface DriverSecureAuthentication {
    enableSecureAuthentication?: boolean;
    authenticationType?: string;
    plainTextKeyValue?: string;
    mmsCert: string;
    mmsClientPrivateCert: string;
    serverCert?: string;
    macAlgo?: string;
    supportObsoleteObjectIds?: boolean;
    excludeAuthenticationValue?: boolean;
}

export interface DriverSecurity {
    tlsTransport: DriverTlsTransport;
    secureAuthentication: DriverSecureAuthentication;
}

export interface DriverReconnect {
    initialReconnectBackoff?: number;
    maxReconnectBackoff?: number;
    circuitBreakerFailThreshold?: number;
    circuitBreakerReset?: number;
}

export interface DriverTriggerOptions {
    dataChange?: boolean;
    qualityChange?: boolean;
    dataUpdate?: boolean;
    integrity?: boolean;
    generalInterrogation?: boolean;
}

export interface DriverReporting {
    // entryIdStore?: string;
    reportingRcb?: string;
    // reportDrainInterval?: number;
    integrityPeriod?: number;
    bufferTime?: number;
    optionalFields?: string;
    triggerOptions?: DriverTriggerOptions;
}

export interface DriverIecAdvanceSettings {
    osiSettings?: DriverOsi;
    security?: DriverSecurity;
    timeouts?: DriverTimeouts;
    // reconnect?: DriverReconnect;
    reporting?: DriverReporting;
}

export type DriverIECSettings = DriverSettings<
    DriverIecBasicSettings,
    DriverIecAdvanceSettings
>;

// ==========================================
// MODBUS Settings
// ==========================================

export interface DriverSerialSettings {
    serialPort: string;
    baudRate: number;
    dataBits: number;
    stopBits: number;
    parity: string;
    flowControl: string;
}

export interface DriverModbusBasicSettings extends BaseProtocolBasicSettings {
    protocol: string;
    hostIp: string;
    port: number;
    unitId: number;
    serialSettings: DriverSerialSettings;
    addressBase: number;
}

export interface DriverDataHandling {
    swapBytes: boolean;
    swapWords: boolean;
    swapDoubleWords: boolean;
}

export interface DriverBatching {
    maxRegisterPerRequest: number;
    maxCoilsPerRequest: number;
    maxAddressGap: number;
}

export interface DriverModbusAdvanceSettings {
    connectionTimeout: number;
    retryCount: number;
    dataHandling: DriverDataHandling;
    batching: DriverBatching;
}

export type DriverModbusSettings = DriverSettings<
    DriverModbusBasicSettings,
    DriverModbusAdvanceSettings
>;

// ==========================================
// OPC UA Settings
// ==========================================

export interface DriverOpcUaBasicSettings extends BaseProtocolBasicSettings {
    endpointUrl: string;
}

export interface DriverOpcUaSecurity {
    securityPolicy: string;
    securityMode: string;
    authenticationType: string;
    username: string;
    password: string;
    certificatesBrowser: string;
    clientCert: string;
    clientPrivateKey: string;
}

export interface DriverOpcUaTimeouts {
    requestTimeout: number;
    sessionTimeout: number;
}

export interface DriverOpcUaSubscription {
    mode: string;
    publishingInterval: string;
    lifetimeCount: string;
    maxKeepAliveCount: string;
    maxNotificationPerPublish: string;
}

export interface DriverOpcUaAdvanceSettings {
    security: DriverOpcUaSecurity;
    timeouts: DriverOpcUaTimeouts;
    subscription: DriverOpcUaSubscription;
}

export type DriverOpcUaSettings = DriverSettings<
    DriverOpcUaBasicSettings,
    DriverOpcUaAdvanceSettings
>;

// ==========================================
// SQL Database Settings (MySQL, Postgres, MSSQL)
// ==========================================

export interface BaseSqlConnectionSettings {
    connectionName: string;
    databaseType: string;
    host: string;
    port: string;
    username: string;
    password: string;
    databaseName: string;
    pollingInterval: number;
}

export interface DriverMssqlConnectionSettings extends BaseSqlConnectionSettings {
    authentication: string;
    instanceName: string;
    encryption: boolean;
    trustServerCert: boolean;
}

export type DriverSqlBasicSettings =
    DriverSqlSettings<BaseSqlConnectionSettings>;
export type DriverMssqlSettings =
    DriverSqlSettings<DriverMssqlConnectionSettings>;

// ==========================================
// Driver-Specific Connection Configs (Discriminated Union)
// ==========================================

export interface BaseDriverConnectionConfig {
    instanceName: string;
    connectionName: string;
    newConnectionName?: string;
}

export interface IecConnectionConfig extends BaseDriverConnectionConfig {
    driverType: "IEC61850";
    settings?: DriverIECSettings;
}

export interface ModbusConnectionConfig extends BaseDriverConnectionConfig {
    driverType: "MODBUS";
    settings?: DriverModbusSettings;
}

export interface OpcUaConnectionConfig extends BaseDriverConnectionConfig {
    driverType: "OPC_UA";
    settings?: DriverOpcUaSettings;
}

export interface StandardSqlConnectionConfig extends BaseDriverConnectionConfig {
    driverType: "MYSQL" | "POSTGRES";
    settings?: DriverSqlBasicSettings;
}

export interface MssqlConnectionConfig extends BaseDriverConnectionConfig {
    driverType: "MSSQL";
    settings?: DriverMssqlSettings;
}

export type DriverConfig =
    | IecConnectionConfig
    | ModbusConnectionConfig
    | OpcUaConnectionConfig
    | StandardSqlConnectionConfig
    | MssqlConnectionConfig;

// ==========================================
// Main Generic Payload Interfaces
// ==========================================

export interface CommsTestParams<TDriver extends DriverConfig = DriverConfig> {
    drivers: TDriver[];
    nameSuffix?: string;
}

// 1. Text / Number Inputs -> data-testid="input-${field}-${connectionName}"
export type ConnectionInputField =
    // Modbus
    | "connectionName"
    | "host"
    | "port"
    | "unitId"
    | "serialPort"
    | "pollingRate"
    | "highest"
    | "higher"
    | "high"
    | "normal"
    | "connectTimeout"
    | "retryCount"
    | "maxRegistersPerRequest"
    | "maxCoilsPerRequest"
    | "maxGap"
    // Add IEC61850 / OPC_UA / SQL input keys here as needed:
    | "ipAddress"
    | "mmsPort"
    | "maxURCBs"
    | "endpointUrl"
    | "username"
    | "password"
    | "pollingInterval"
    | "clientCert"
    | "clientKey"
    | "requestTimeout"
    | "sessionTimeout"
    | "publishingInterval"
    | "lifetimeCount"
    | "maxKeepAliveCount"
    | "hostRedundant"
    | "portRedundant"
    | "callingApTitle"
    | "callingAeQualifier"
    | "calledApTitle"
    | "calledAeQualifier"
    | "privateCertificate"
    | "trustStore"
    | "peerCertificateSubject"
    | "tls12Ciphers"
    | "tls13Ciphers"
    | "ReportingRCB"
    | "integrityPeriod"
    | "bufferTime"
    | "optionalFields"
    | "triggerDataChange"
    | "maxNotificationsPerPublish";

// 2. Select Dropdowns -> data-testid="select-input-${field}-${connectionName}"
export type ConnectionSelectField =
    // Modbus
    | "protocol"
    | "baudRate"
    | "dataBits"
    | "stopBits"
    | "parity"
    | "flowControl"
    | "addressBase"
    | "pollingMode"
    // Add IEC61850 / OPC_UA / SQL select keys here as needed:
    | "databaseName"
    | "securityPolicy"
    | "securityMode"
    | "authType"
    | "databaseType"
    | "instanceName"
    | "mode"
    | "minimalTlsVersion"
    | "authenticationType"
    | "macAlgorithm"
    | "authentication";

// 3. Toggle Switches -> data-testid="switch-${field}-${connectionName}"
export type ConnectionSwitchField =
    // Modbus
    | "swapBytes"
    | "swapWords"
    | "swapDoubleWords"
    // Add IEC61850 / SQL switch keys here as needed:
    | "tls"
    | "tlsPolicies"
    | "encrypt"
    | "preconfiguredSCL"
    | "doNotSendMMSAbort"
    | "enabled"
    | "supportObsoleteObjectIds"
    | "excludeAuthenticationValue"
    | "triggerGeneralInterrogation"
    | "triggerIntegrity"
    | "triggerDataUpdate"
    | "triggerQualityChange"
    | "trustServerCertificate";

export type ConnectionButtonField =
    // IEC
    | "tlsCertificatesBrowse"
    | "mmsCertificatesBrowse"
    // OPCUA
    | "certificatesBrowse";
