// ─── User ───────────────────────────────────────────────────────────────────

export interface UserItem {
  adminUserId: string
  userId: string
  userName: string
  userEmail: string
  tmpUserEmail?: string | null
  userStatus: string          // "Active" | "Disabled" | "Pending" etc.
  previousUserStatus?: string | null
  createdDate?: string | null
  invitedDate?: string | null
  invitedBy?: string | null
  rolesList?: string | null   // comma-separated string e.g. "Admin,User,OWNER"
  roles?: unknown[]
  customRoleId?: string | null
  customRoleName?: string | null
  customRoleDesc?: string | null
  tags?: string | null        // comma-separated string e.g. "test,local"
  isOrgInitialUser?: string | null  // "YES" | "NO"
}

export interface GetUsersPayload {
  search?: string
  fullTextSearch?: string
  offset?: number
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface InviteUserPayload {
  userName: string
  userEmail: string
  tmpUserEmail: string  // API validates this field for invite
  name?: string
  lastName?: string
  phoneNumber?: string
  customRoleId?: string
  rolesList?: string   // comma-separated string e.g. "ADMIN,USER"
  tags?: string        // comma-separated string e.g. "prod,backend"
}

export interface InviteUserWithLinkPayload {
  userName: string
  userEmail: string
  tmpUserEmail: string
  customRoleId?: string
  CustomRoleId?: string  // PascalCase variant for backends that require it
  Roles?: string[]     // array of role names e.g. ["OWNER", "VIEWER"]
  tags?: string        // comma-separated string
}

export interface UpdateUserPayload {
  name?: string
  lastName?: string
  phoneNumber?: string
  customRoleId?: string
  CustomRoleId?: string  // PascalCase variant for backends that require it
  Roles?: string[]     // array of role names e.g. ["OWNER", "VIEWER"]
  tags?: string        // comma-separated string e.g. "prod,backend"
}

// ─── Custom Role ─────────────────────────────────────────────────────────────

export interface PermissionItem {
  controllerName: string
  apiName: string
  isAllowed: boolean
}

export interface ControllerPermissions {
  controllerName: string
  apiPermissions: PermissionItem[]
}

export interface CustomRoleItem {
  roleId: string
  orgId?: string
  roleName: string
  roleDescription?: string
  roleDefinition?: string
  tags?: string
  level?: string
  roleCreatedDate?: string
  permissions?: ControllerPermissions[]
}

export interface GetCustomRolesPayload {
  search?: string
  page?: number
  limit?: number
}

export interface AddCustomRolePayload {
  roleName: string
  roleDescription?: string
  roleDefinition?: string
  tags?: string
  level?: string
  permissions?: ControllerPermissions[]
}

export interface UpdateCustomRolePayload {
  roleName?: string
  roleDescription?: string
  roleDefinition?: string
  tags?: string
  level?: string
  permissions?: ControllerPermissions[]
}

// ─── API Key ─────────────────────────────────────────────────────────────────

export interface ApiKeyItem {
  keyId: string
  apiKey?: string | null          // key value (only on creation)
  orgId?: string
  keyName?: string | null
  keyCreatedDate?: string | null
  keyExpiredDate?: string | null
  keyDescription?: string | null
  keyStatus?: string | null       // null = active in some cases
  rolesList?: string | null       // comma-separated string
  roles?: unknown[]
  customRoleId?: string | null
  customRoleName?: string | null
  customRoleDesc?: string | null
}

export interface GetApiKeysPayload {
  search?: string
  page?: number
  limit?: number
}

export interface AddApiKeyPayload {
  keyName: string
  keyDescription?: string
  customRoleId?: string
  Roles?: string[]     // array of role names e.g. ["OWNER", "VIEWER"]
  tags?: string        // comma-separated string e.g. "prod,backend"
}

export interface UpdateApiKeyPayload {
  keyName?: string
  keyDescription?: string
  customRoleId?: string
  CustomRoleId?: string  // PascalCase variant for backends that require it
  Roles?: string[]     // array of role names e.g. ["OWNER", "VIEWER"]
  tags?: string        // comma-separated string e.g. "prod,backend"
}

// ─── Merchant ────────────────────────────────────────────────────────────────

export interface MerchantItem {
  id: string
  orgId?: string | null
  code?: string | null
  name?: string | null
  description?: string | null
  contactEmail?: string | null
  tags?: string | null
  contactPhone?: string | null
  payinFeePct?: number | null
  payoutFeePct?: number | null
  payinMinAmount?: number | null
  payinMaxAmount?: number | null
  payoutMinAmount?: number | null
  payoutMaxAmount?: number | null
  payinDailyTxAmountLimit?: number | null
  payinDailyTxCountLimit?: number | null
  currentPayinDailyTxAmount?: number | null
  currentPayinDailyTxCount?: number | null
  status?: string | null
  createdDate?: string | null
  payInBankAccountCount?: number | null
  payOutBankAccountCount?: number | null
  currentBalance?: number | null
  currentBalanceDecimal?: number | null
}

export interface GetMerchantsPayload {
  FullTextSearch?: string
  page?: number
  limit?: number
  Status?: string
}

export interface AddMerchantPayload {
  OrgCustomId?: string
  OrgName?: string
  OrgDescription?: string
  OrgType?: string
  Tags?: string
  Status?: string
  Merchant?: {
    Code?: string
    Name?: string
    ContactEmail?: string
    ContactPhone?: string
    PayinFeePct?: number | string
    PayoutFeePct?: number | string
    PayinMinAmount?: number | string
    PayinMaxAmount?: number | string
    PayoutMinAmount?: number | string
    PayoutMaxAmount?: number | string
  }
}

export interface UpdateMerchantPayload {
  Code?: string
  Name?: string
  ContactEmail?: string
  ContactPhone?: string
  PayinFeePct?: number | string
  PayoutFeePct?: number | string
  PayinMinAmount?: number | string
  PayinMaxAmount?: number | string
  PayoutMinAmount?: number | string
  PayoutMaxAmount?: number | string
}

// ─── Merchant Org Users & API Keys ───────────────────────────────────────────

export interface OrgUserItem {
  orgUserId: string
  userId?: string | null
  userName?: string | null
  userEmail?: string | null
  tmpUserEmail?: string | null
  userStatus?: string | null
  tags?: string | null
  rolesList?: string | null
  roles?: unknown[]
  isOrgInitialUser?: string | null
  createdDate?: string | null
  invitedDate?: string | null
  invitedBy?: string | null
}

export interface OrgApiKeyItem {
  keyId: string
  apiKey?: string | null
  keyName?: string | null
  keyDescription?: string | null
  keyStatus?: string | null
  keyCreatedDate?: string | null
  rolesList?: string | null
  roles?: unknown[]
}

export interface InviteOrgUserPayload {
  UserName: string
  UserEmail: string
}

// ─── Bank Account ────────────────────────────────────────────────────────────

export interface BankItem {
  bankCode: string
  bankName?: string | null
  bankShortName?: string | null
  bankNameEng?: string | null
  bankNameTh?: string | null
  qrSupportFlag?: boolean | null
  type?: string | null
}

export interface BankAccountItem {
  accountId: string
  bankAccountId?: string | null
  orgId?: string | null
  bankCode?: string | null
  bankName?: string | null
  accountNumber?: string | null
  accountName?: string | null
  promptPayId?: string | null
  tags?: string | null
  accountType?: string | null       // "PromptPay" | "Native"
  accountCategory?: string | null   // "PayIn" | "PayOut"
  accountLevel?: string | null      // "Global" | "Selected"
  payinMinAmount?: number | null
  payinMaxAmount?: number | null
  payoutMinAmount?: number | null
  payoutMaxAmount?: number | null
  dailyQuota?: number | null
  currentDailyPayinAmount?: number | null
  currentDailyPayinCount?: number | null
  currentDailyLastPayinEpoch?: number | null
  status?: string | null
  createdDate?: string | null
  merchantLinkCount?: number | null
  currentBalance?: number | null
  currentBalanceDecimal?: number | null
  currentWalletBalance?: number | null
  currentWalletBalanceDecimal?: number | null
  bookBankImageBase64?: string | null
  bookBankMimeType?: string | null
  bookBankFileDocumentId?: string | null
}

export interface AccountDocItemRow {
  id?: string | null
  productType?: string | null
  productCode?: string | null
  productDesc?: string | null
  quantity?: number | null
  unitPrice?: number | null
  totalPrice?: number | null
  netAmount?: number | null
}

export interface PurchaseCashItem {
  id?: string | null
  orgId?: string | null
  code?: string | null
  documentNo?: string | null
  description?: string | null
  documentType?: string | null
  documentSubType?: string | null
  documentDate?: string | null
  totalPrice?: number | null
  netAmount?: number | null
  grandTotal?: number | null
  status?: string | null
  rejectReason?: string | null
  documentParams?: string | null
  createdDate?: string | null
  updatedDate?: string | null
  approvedDate?: string | null
  statusDate?: string | null
  items?: AccountDocItemRow[] | null
}

export interface PurchaseCashResult {
  status?: string | null
  description?: string | null
  accountDoc?: PurchaseCashItem | null
}

export interface PointTopUpQrParams {
  qrCode?: string | null
  qrCodeImageBase64?: string | null
  paymentUrl?: string | null
  externalPaymentRequestId?: string | null
  generatedAmount?: number | null
  payinBankCode?: string | null
  payinBankAccountNo?: string | null
  payinBankAccountName?: string | null
  payinPromptPayId?: string | null
  slipUploadUrl?: string | null
  paymentStatusUrl?: string | null
  expireAt?: string | null
  websocketPath?: string | null
  sessionId?: string | null
  gatewayBaseUrl?: string | null
}

export interface GetBankAccountsPayload {
  FullTextSearch?: string
  AccountCategory?: string
  AccountType?: string
  AccountLevel?: string
  page?: number
  limit?: number
}

export interface AddBankAccountPayload {
  BankCode?: string
  AccountNumber?: string
  AccountName?: string
  PromptPayId?: string
  Tags?: string
  AccountType?: string
  AccountCategory?: string
  AccountLevel?: string
  PayinMinAmount?: number
  PayinMaxAmount?: number
  PayoutMinAmount?: number
  PayoutMaxAmount?: number
  DailyQuota?: number
}

export interface UpdateBankAccountPayload {
  BankCode?: string
  AccountNumber?: string
  AccountName?: string
  PromptPayId?: string
  Tags?: string
  AccountType?: string
  AccountLevel?: string
  PayinMinAmount?: number
  PayinMaxAmount?: number
  PayoutMinAmount?: number
  PayoutMaxAmount?: number
  DailyQuota?: number
}

export interface BankAccountMerchantItem {
  merchantId: string
  merchantName?: string | null
  merchantCode?: string | null
  isSelected?: boolean | null
}

// ─── QR Payment ──────────────────────────────────────────────────────────────

export interface SubmitPaymentRequestPayload {
  RefId: string
  RefId1?: string
  RefId2?: string
  Description?: string
  Currency?: string
  RequestedAmount: number
  QrProvider?: string
  SelectedPayInBankAccountId?: string
}

export interface PaymentRequestResponse {
  id?: string
  referenceId?: string
  requestedAmount?: number
  generatedAmount?: number
  currency?: string
  qrCode?: string
  qrCodeImage?: string
  isQrAvailable?: boolean | null
  payInBankAccountNo?: string
  payInBankAccountName?: string
  payInBankCode?: string
  payInPromptPayId?: string | null
  websocketPath?: string
  sessionId?: string
  slipUploadUrl?: string | null
  paymentStatusUrl?: string | null
}

// ─── Pay-In Requests ─────────────────────────────────────────────────────────

export interface PayInRequestItem {
  id: string
  createdDate?: string | null
  merchantCode?: string | null
  merchantName?: string | null
  payInBankCustodyType?: string | null
  generatedAmount?: number | null
  requestedAmount?: number | null
  currency?: string | null
  status?: string | null
  statusCode?: string | null
  statusReason?: string | null
  refId?: string | null
  refId1?: string | null
  refId2?: string | null
  refId3?: string | null
  paymentTxId?: string | null
  payerName?: string | null
  // bank account fields (API uses lowercase 'payin')
  payinBankCode?: string | null
  payinBankAccountNo?: string | null
  payinBankAccountName?: string | null
  payinPromptPayId?: string | null
  payinAccountType?: string | null
  payinAccountLevel?: string | null
  payinIsPeerToPeer?: boolean | null
  payinPeer2PeerPayoutId?: string | null
  payInFeePct?: number | null
  payInFeeDecimal?: number | null
  payInSlipUploadCount?: number | null
  noticeCount?: number | null
}

export interface PayInRequestDetail extends PayInRequestItem {
  orgId?: string | null
  description?: string | null
  qrProvider?: string | null
  responseDataObj?: string | null
  processingSteps?: string[] | null
  processingMessages?: string | null
  merchantId?: string | null
  paymentTxId?: string | null
  direction?: string | null
  jobId?: string | null
  slipUploadUrl?: string | null
  paymentStatusUrl?: string | null
  expireDate?: string | null
}

export interface GetPayInRequestsPayload {
  fullTextSearch?: string
  direction?: string
  status?: string
  fromDate?: string
  toDate?: string
  offset?: number
  limit?: number
}

// ─── Pay-In Transactions ─────────────────────────────────────────────────────

export interface PaymentTxJobParameter {
  name?: string | null
  value?: string | null
}

export interface PaymentTxJob {
  id?: string | null
  orgId?: string | null
  status?: string | null
  jobMessage?: string | null
  jobMessage2?: string | null
  name?: string | null
  tags?: string | null
  description?: string | null
  type?: string | null
  progressPct?: number | null
  succeedCount?: number | null
  failedCount?: number | null
  createdDate?: string | null
  startDate?: string | null
  endDate?: string | null
  parameters?: PaymentTxJobParameter[] | null
}

export interface PayInTxItem {
  id: string
  orgId?: string | null
  merchantId?: string | null
  merchantCode?: string | null
  merchantName?: string | null
  payInBankCustodyType?: string | null
  paymentRequestId?: string | null
  description?: string | null
  currency?: string | null
  payerName?: string | null
  tags?: string | null
  status?: string | null
  direction?: string | null
  txAmount?: number | null
  txAmountDecimal?: number | null
  payInFeePct?: number | null
  payInFee?: number | null
  payInFeeDecimal?: number | null
  payInTotalAmount?: number | null
  payInTotalAmountDecimal?: number | null
  payInBankAccountId?: string | null
  payInBankCode?: string | null
  payInBankAccountNo?: string | null
  payInBankAccountName?: string | null
  fromBankCode?: string | null
  fromBankAccountNo?: string | null
  fromBankAccountName?: string | null
  payInAccountType?: string | null
  payInPromptPayId?: string | null
  txIsPeerToPeer?: boolean | null
  refId1?: string | null
  refId2?: string | null
  refId3?: string | null
  processingMessages?: string | null
  statusReason?: string | null
  createdDate?: string | null
  processingSteps?: string[] | null
  rawInputObj?: unknown | null
  jobId?: string | null
  noticeCount?: number | null
}

export interface PayInTxDetail extends PayInTxItem {
  rawInput?: string | null
  rawInputObj?: unknown | null
}

export interface GetPayInTxPayload {
  fullTextSearch?: string
  status?: string
  direction?: string
  fromDate?: string
  toDate?: string
  offset?: number
  limit?: number
}

// ─── Pay-Out Transactions ─────────────────────────────────────────────────────

export interface PayOutTxItem {
  id: string
  orgId?: string | null
  merchantId?: string | null
  merchantCode?: string | null
  merchantName?: string | null
  payInBankCustodyType?: string | null
  paymentRequestId?: string | null
  description?: string | null
  currency?: string | null
  tags?: string | null
  status?: string | null
  statusReason?: string | null
  direction?: string | null
  txAmount?: number | null
  txAmountDecimal?: number | null
  payoutFeePct?: number | null
  payOutFeePct?: number | null
  payoutFeeDecimal?: number | null
  payOutTotalAmountDecimal?: number | null
  payoutFeePayer?: string | null
  payInBankCode?: string | null
  payInBankAccountNo?: string | null
  payInBankAccountName?: string | null
  payInPromptPayId?: string | null
  payOutBankCode?: string | null
  payOutBankAccountNo?: string | null
  payOutBankAccountName?: string | null
  payOutPromptPayId?: string | null
  payOutAccountType?: string | null
  fromBankCode?: string | null
  fromBankAccountNo?: string | null
  fromBankAccountName?: string | null
  refId1?: string | null
  refId2?: string | null
  refId3?: string | null
  txIsPeerToPeer?: boolean | null
  processingMessages?: string | null
  createdDate?: string | null
  processingSteps?: string[] | null
  rawInputObj?: unknown | null
  jobId?: string | null
  noticeCount?: number | null
  payoutIsWithdrawal?: boolean | null
}

export interface PayOutTxDetail extends PayOutTxItem {
  rawInput?: string | null
}

export interface GetPayOutTxPayload {
  fullTextSearch?: string
  status?: string
  direction?: string
  fromDate?: string
  toDate?: string
  offset?: number
  limit?: number
}

// ─── Wallet ──────────────────────────────────────────────────────────────────

export interface WalletItem {
  id?: string | null
  orgId?: string | null
  merchantId?: string | null
  pointBalance?: number | null
  pointBalanceDecimal?: number | null
  status?: string | null
  createdDate?: string | null
  name?: string | null
  tags?: string | null
  description?: string | null
}

export interface PointTxItem {
  id?: string | null
  walletId?: string | null
  orgId?: string | null
  merchantId?: string | null
  createdDate?: string | null
  tags?: string | null
  tags2?: string | null
  description?: string | null
  txAmount?: number | null
  txAmountDecimal?: number | null
  txType?: number | null
  previousBalance?: number | null
  previousBalanceDecimal?: number | null
  currentBalance?: number | null
  currentBalanceDecimal?: number | null
}

export interface AddPointPayload {
  Tags?: string
  Description?: string
  TxAmount?: number
  TxAmountDecimal?: number
}

export interface GetPointTxsPayload {
  Offset?: number
  Limit?: number
}

export interface SubmitLinePaymentTxPayload {
  PaymentAmount: number
  RemainAmount?: number
  TxType?: string
  SourceBankCode?: string
  SourceBankAccountNo?: string
  DestinationBankCode?: string
  DestinationAccountNo?: string
}

// ─── Common ──────────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  limit: number
}

export interface CountResponse {
  count: number
}

export interface MerchantSummaryItem {
  merchantCode?: string | null
  merchantStatus?: string | null
  merchantCount?: number | null
  txAmount?: number | null
  feeAmount?: number | null
  balanceAmount?: number | null
}

export interface MerchantSummaryResponse {
  merchantCount?: number | null
  merchantCountByStatus?: MerchantSummaryItem[] | null
  merchantsBalances?: MerchantSummaryItem[] | null
  merchantsPayInSummary?: MerchantSummaryItem[] | null
  merchantsPayOutSummary?: MerchantSummaryItem[] | null
}

export interface DailyRevenueItem {
  date?: string | null
  payInFee?: number | null
  payOutFee?: number | null
}

export interface DailyMerchantRevenueItem {
  date?: string | null
  merchantCode?: string | null
  payInAmount?: number | null
  payOutAmount?: number | null
  payInFee?: number | null
  payOutFee?: number | null
}

export interface RevenueSummaryResponse {
  totalPayInAmount?: number | null
  totalPayOutAmount?: number | null
  totalPayInFee?: number | null
  totalPayOutFee?: number | null
  totalPayInCount?: number | null
  totalPayOutCount?: number | null
  payInByMerchant?: MerchantSummaryItem[] | null
  payOutByMerchant?: MerchantSummaryItem[] | null
  dailyRevenue?: DailyRevenueItem[] | null
  dailyMerchantRevenue?: DailyMerchantRevenueItem[] | null
}

// ─── Pay-In Slip (Payment Document) ─────────────────────────────────────────

export interface PayInSlipItem {
  id: string                           // primary key from API
  orgId?: string | null
  merchantId?: string | null
  merchantCode?: string | null
  merchantName?: string | null
  paymentRequestId?: string | null
  description?: string | null
  currency?: string | null
  tags?: string | null
  status?: string | null              // Pending | Approved | Rejected
  direction?: string | null
  txAmount?: number | null
  txAmountDecimal?: number | null
  txAmountStr?: string | null
  fileDocumentId?: string | null
  uploadedFilePath?: string | null
  refId?: string | null
  payInBankAccountId?: string | null
  payInBankCode?: string | null
  payInBankAccountNo?: string | null
  payInBankAccountName?: string | null
  payInAccountType?: string | null      // "PromptPay" | "Native"
  payInPromptPayId?: string | null
  payOutBankAccountId?: string | null
  payOutBankCode?: string | null
  payOutBankAccountNo?: string | null
  payOutBankAccountName?: string | null
  fromBankCode?: string | null
  fromBankAccountNo?: string | null
  fromBankAccountName?: string | null
  payerName?: string | null
  rejectReason?: string | null
  paymentTransactionId?: string | null
  processingMessages?: string | null
  processingSteps?: string[] | null
  mimeType?: string | null
  documentType?: string | null
  previewUrl?: string | null
  imageBase64?: string | null
  isPeerToPeer?: boolean | null
  createdDate?: string | null
}

export interface PayInSlipDetail extends PayInSlipItem {}

export interface GetPayInDocumentsPayload {
  fullTextSearch?: string
  status?: string
  direction?: string
  offset?: number
  limit?: number
  fromDate?: string
  toDate?: string
}

export interface AddPayInDocumentPayload {
  ImageBase64: string
  MimeType: string
  TxAmountDecimal: number
  PayInBankAccountId: string
  MerchantId: string
  RefId: string
  Direction?: string
  DocumentType?: string
  Currency?: string
}

export interface UpdatePayInDocumentPayload {
  TxAmountDecimal?: number
  PayInBankAccountId?: string
  RefId?: string
}

export interface ApprovePayInDocumentPayload {
  TxAmountDecimal: number
  TxAmount?: number
  Currency?: string
  RefId: string
  PayInBankAccountId: string
  MerchantId: string
}

export interface RejectPayInDocumentPayload {
  TxAmountDecimal: number
  TxAmount?: number
  Currency?: string
  RefId: string
  PayInBankAccountId: string
  MerchantId: string
  RejectReason: string
}

// ─── Pay-Out Requests ────────────────────────────────────────────────────────

export interface PayOutRequestItem {
  id: string
  createdDate?: string | null
  orgId?: string | null
  merchantId?: string | null
  merchantId2?: string | null
  merchantCode?: string | null
  merchantName?: string | null
  payInBankCustodyType?: string | null
  description?: string | null
  currency?: string | null
  status?: string | null            // "Pending" | "Paid" | "Rejected"
  direction?: string | null
  generatedAmount?: number | null
  requestedAmount?: number | null
  tags?: string | null
  refId?: string | null
  refId1?: string | null
  refId2?: string | null
  refId3?: string | null
  rejectReason?: string | null
  statusReason?: string | null
  statusCode?: string | null
  paymentTxId?: string | null
  // Source (PayIn) bank account — API uses camelCase "payin" (lowercase)
  payinBankAccountId?: string | null
  payinBankCode?: string | null
  payinBankAccountNo?: string | null
  payinBankAccountName?: string | null
  payinAccountType?: string | null
  payinAccountLevel?: string | null
  payinPromptPayId?: string | null
  isPayInBankAccountOverride?: boolean | null
  payinBankCodeOverride?: string | null
  payinBankAccountNoOverride?: string | null
  payinBankAccountNameOverride?: string | null
  payinPromptPayIdOverride?: string | null
  payinAccountTypeOverride?: string | null
  payInFeePct?: number | null
  selectedPayInBankAccountId?: string | null
  // Destination (PayOut) bank account — API uses camelCase "payout" (lowercase)
  payoutBankAccountId?: string | null
  payoutBankCode?: string | null
  payoutBankAccountNo?: string | null
  payoutBankAccountName?: string | null
  payoutPromptPayId?: string | null
  payoutAccountType?: string | null
  payoutAccountLevel?: string | null
  payoutFeePct?: number | null
  payoutFeeDecimal?: number | null
  payOutTotalAmountDecimal?: number | null
  isPartialyPayout?: boolean | null
  payoutFeePayer?: string | null
  totalPayOutPaidAmountDecimal?: number | null
  totalPayOutPendingPaidAmountDecimal?: number | null
  payOutTotalAmountDecimalP2P?: number | null
  payOutSlipUploadCount?: number | null
  isQrAvailable?: boolean | null
  qrCodeImage?: string | null
  qrCode?: string | null
  qrCodeP2P?: string | null
  noticeCount?: number | null
  payoutPartialCountP2P?: number | null
  payoutPartialCountLimitP2P?: number | null
  payoutIsWithdrawal?: boolean | null
}

export interface PartialPayoutItem {
  payinRequestId?: string | null
  txDate?: string | null
  expireDate?: string | null
  partialAmount?: number | null
  status?: string | null
}

export interface PayOutRequestDetail extends PayOutRequestItem {
  processingMessages?: string | null
  processingSteps?: string[] | null
  responseData?: string | null
  responseDataObj?: unknown | null
  merchantMinPayout?: number | null
  merchantMaxPayout?: number | null
  qrCode?: string | null
  qrCodeImage?: string | null
  qrCodeP2P?: string | null
  partialPayouts?: PartialPayoutItem[] | null
  jobId?: string | null
}

export interface GetPayOutRequestsPayload {
  fullTextSearch?: string
  status?: string
  fromDate?: string
  toDate?: string
  offset?: number
  limit?: number
}

export interface CreatePayOutRequestPayload {
  MerchantId: string
  RefId?: string
  RefId1?: string
  RefId2?: string
  RefId3?: string
  Description?: string
  Currency?: string
  RequestedAmount: number
  QrProvider?: string
  Tags?: string
  PayoutFeePayer?: string
  PayoutIsWithdrawal?: boolean
  PayinBankAccountId?: string
  // Manual override — server reads these root-level fields when PayinBankAccountId is empty
  BankCode?: string
  BankAccountNo?: string
  BankAccountName?: string
  PromptPayId?: string
}

export interface UpdatePayOutRequestPayload {
  MerchantId?: string
  PayinBankAccountId?: string
  Description?: string
  RefId?: string
}

export interface ApprovePayOutRequestPayload {
  PayoutBankAccountId?: string
}

export interface RejectPayOutRequestPayload {
  RejectReason: string
}

// ─── Agent ───────────────────────────────────────────────────────────────────

export interface AgentItem {
  agentId: string
  orgId?: string | null
  code?: string | null
  description?: string | null
  tags?: string | null
  agentStatus?: string | null
  agentType?: string | null
  createdDate?: string | null
  lastSeenDate?: string | null
  lastSeenErrorDate?: string | null
  bankAccountsSelectedObj?: { bankCode?: string | null; accountNumber?: string | null; accountName?: string | null }[] | null
  agentConfigObj?: { userName?: string | null; apiKey?: string | null; agentImageTag?: string | null } | null
}

export interface GetAgentsPayload {
  FullTextSearch?: string
  Status?: string
  AgentType?: string
  Page?: number
  Limit?: number
}

export interface AgentEventItem {
  eventId?: string | null
  id?: string
  agentId?: string | null
  eventType?: string | null
  channel?: string | null
  tags?: string | null
  status?: string | null
  statusDesc?: string | null
  errorCount?: number | null
  createdDate?: string | null
}

export interface GetAgentEventsPayload {
  FullTextSearch?: string
  EventType?: string
  Channel?: string
  FromDate?: string
  ToDate?: string
  Page?: number
  Limit?: number
}
