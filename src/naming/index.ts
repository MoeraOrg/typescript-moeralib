export {
    MoeraNaming,
    MoeraNamingError,
    MoeraNamingApiError,
    MoeraNamingConnectionError,
    MAIN_NAMING_SERVER,
    DEV_NAMING_SERVER,
    NAME_MAX_LENGTH,
    NAME_WITH_GENERATION_MAX_LENGTH,
    ANONYMOUS_NODE_NAME,
    ANONYMOUS_NODE_PUBLIC_KEY,
    ANONYMOUS_NODE_PRIVATE_KEY,
    isNodeNameLengthValid,
    parseNodeName,
    expand,
    resolve,
    shorten
} from "./naming";
export { validateSchema as validateNamingSchema } from "./validate";
