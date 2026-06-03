# 课时管家微信小程序需求说明

## 背景

学生一次性向老师购买 20 个课时，每个课时为 60 分钟。购买和付款不在小程序内完成，通常发生在微信聊天转账或线下付款后。小程序只负责记录课时包入账、上课签到下课、课时扣除和历史透明展示。学生预约并上课后，需要按照实际上课分钟数扣除课时。过去依赖纸质记录和学生自觉签到下课，容易出现忘签、漏扣、记录不透明、双方对账困难等问题。

本小程序目标是让课时变化公开、透明、可追溯，并降低非整数上课时长带来的计算成本。

## 核心规则

- 1 个课时 = 60 分钟。
- 老师先创建课堂组织，并生成邀请码或二维码。
- 学生使用邀请码或扫码申请加入课堂。
- 老师审核通过后，才建立老师-学生关系。
- 只有已加入课堂的学生和老师，才能互相看到预约、课时包、签到下课、补签和流水信息。
- 系统内部以分钟为最小单位保存课时余额和课程消耗。
- 展示给用户时可换算为课时，例如 85 分钟 = 1.42 课时。
- 学生每次购买固定 20 课时，即 1200 分钟。
- 小程序不直接发起支付、不处理收款。
- 课时包入账有两种方式：
  - 学生在微信聊天或线下付款后，提交 20 课时包入账申请，由老师确认后生成课时包。
  - 老师确认已收款后，主动为学生添加 20 课时包。
- 每次下课后根据签到与下课时间自动计算消耗分钟数，并从当前课时包扣除。
- 剩余课时不足时，最多扣到 0，并提醒提交入账申请或联系老师添加课时包。

## 角色

### 学生

- 使用老师提供的邀请码或二维码申请加入课堂。
- 查看剩余课时。
- 签到开始上课。
- 下课结束上课。
- 查看课时扣除历史。
- 忘记签到或下课时提交补签申请。
- 查看补签审批状态。

### 老师

- 创建课堂组织，生成邀请码或二维码。
- 审核学生加入课堂申请。
- 查看学生剩余课时和历史记录。
- 查看学生当前是否正在上课。
- 审批或驳回补签申请。
- 确认学生提交的课时包入账申请。
- 主动添加 20 课时包。
- 对异常记录进行备注。

## 已实现的 demo 功能

- 首页课时余额看板。
- 登录后按账号身份进入学生端或老师端，不能在真实界面中互相切换视角。
- 老师课堂邀请码。
- 学生申请加入课堂。
- 老师审批学生加入申请。
- 签到、下课、按分钟自动扣课。
- 历史记录列表。
- 学生提交补签。
- 老师审批或驳回补签。
- 学生提交课时包入账申请。
- 老师确认入账或主动添加 20 课时包。
- 预约课程、改约、取消、老师确认预约。
- 老师设置可预约时段，学生只能选择可预约时段提交预约。
- 老师可将某个固定时段指定给某位学生，其他学生不可预约该时段。
- 学生不区分固定学生或非固定学生；固定的是上课时间。某些时间段可被老师指定给某位学生，表示该学生通常在这个时间上课，其他学生不可预约该时段。
- 低课时提醒。
- 余额流水记录。
- 下课后生成待确认课程，老师确认后正式扣课。
- 本地缓存模拟数据。

## 建议补充需求

### 预约与排课

- 预约功能必须建立在课堂关系之上，未加入课堂的学生不能预约该老师。
- 老师先批量设置可预约时间段，不需要区分课程种类。
- 老师可选择未来 1 周或 2 周，勾选每周上课日，例如一周 5 天或 6 天。
- 老师可选择一天内可上课时段：全天、上午、下午、晚上或自定义开始/结束时间。
- 选择全天时，默认生成两个可约时段：10:00-12:00 和 13:00-17:00，中午 12:00-13:00 休息，不生成可约时段。
- 老师可设置公开可约时段，也可把某个上课时段指定给某位学生。
- 学生只能看到仍然开放的公开时段，以及指定给自己的时段。
- 已被预约的时段自动占用，其他学生不可再预约。
- 老师确认、拒绝或调整预约。
- 支持取消课程，并设置取消规则，例如开课前 12 小时内取消需老师确认。
- 课前微信服务通知提醒学生和老师。

当前 demo 已实现老师发布可预约时段、指定学生时段、学生选择时段预约、老师确认、拒绝、取消。

### 课时确认机制

- 下课后生成待确认记录，由老师确认后正式扣课。
- 或者采用自动扣课，老师可在限定时间内纠错。
- 对补签、手动修改、撤销扣课等敏感操作保留审计日志。

当前 demo 采用“下课后待老师确认”的模式，老师在历史记录页确认后才扣课并写入余额流水。

### 防误操作

- 学生签到后若长时间未下课，自动提醒。
- 超过合理时长，例如 4 小时未下课，进入异常状态，由老师确认实际下课时间。
- 签到和下课可记录定位，仅用于辅助判断是否到课。
- 同一学生同一时间只能存在一个进行中的课程。

### 课时包入账

- 小程序只记录课时包入账，不直接收款。
- 学生提交入账申请时可填写付款时间、金额、备注。
- 可选支持上传微信转账截图或收据图片。
- 老师审核通过后才生成 20 课时包。
- 老师可跳过申请流程，主动添加课时包，并填写备注。
- 支持课时包入账历史和发票/收据备注。
- 低于指定阈值，例如 2 课时，提醒学生联系老师续课。

### 多学生与多老师

- 老师端可管理多个学生。
- 一个学生可关联多个老师。
- 当前版本不区分课程种类，因为一对一上课的具体内容往往难以提前固定分类。

### 课堂组织与加入

- 老师创建课堂组织，课堂组织代表一个老师的学生管理空间。
- 老师可分享邀请码或二维码给学生。
- 学生提交加入申请，状态为待确认。
- 老师通过后生成课堂成员关系。
- 老师拒绝后，学生可以重新提交申请。
- 所有业务数据都应关联课堂或老师-学生关系，避免未建立关系的用户互相看到信息。

### 数据透明

- 每次余额变化都生成流水：
  - 课时包入账
  - 正常上课扣除
  - 补签扣除
  - 老师调整
  - 退款或作废
- 流水记录应包含操作人、发生时间、变化前余额、变化后余额、原因。

当前 demo 已在记录页展示课时包入账、正常扣课、补签扣课的余额流水。

### 统计报表

- 按周、月统计上课时长。
- 显示最近消耗速度和预计剩余可上课次数。
- 老师端展示学生课时余额排行榜或低余额列表。

## 云开发数据表建议

### users

- `_id`
- `openid`
- `name`
- `phone`
- `roles`: `student`, `teacher`, `parent`
- `createdAt`

### classrooms

- `_id`
- `teacherId`
- `name`
- `inviteCode`
- `status`
- `createdAt`

### classroomMembers

- `_id`
- `classroomId`
- `teacherId`
- `studentId`
- `status`: `approved`, `removed`
- `joinedAt`

### joinRequests

- `_id`
- `classroomId`
- `teacherId`
- `studentId`
- `studentName`
- `inviteCode`
- `note`
- `status`: `pending`, `approved`, `rejected`
- `reviewedAt`
- `createdAt`

### studentTeacherRelations

- `_id`
- `studentId`
- `teacherId`
- `parentIds`
- `status`
- `createdAt`

### coursePackages

- `_id`
- `studentId`
- `teacherId`
- `title`
- `purchasedMinutes`
- `remainingMinutes`
- `price`
- `paidAt`
- `source`: `student_request` or `teacher_add`
- `requestId`
- `status`
- `createdAt`

### packageRequests

- `_id`
- `studentId`
- `teacherId`
- `minutes`
- `note`
- `paymentTime`
- `amount`
- `voucherFileIds`
- `status`: `pending`, `approved`, `rejected`
- `reviewerId`
- `reviewedAt`
- `createdAt`

### sessions

- `_id`
- `studentId`
- `teacherId`
- `packageId`
- `startTime`
- `endTime`
- `durationMinutes`
- `deductedMinutes`
- `source`: `normal` or `makeup`
- `status`: `active`, `pending_confirm`, `completed`, `cancelled`
- `note`
- `createdAt`

### appointments

- `_id`
- `studentId`
- `teacherId`
- `startTime`
- `endTime`
- `topic`
- `note`
- `status`: `pending`, `confirmed`, `cancelled`, `rejected`
- `createdBy`: `student` or `teacher`
- `createdAt`
- `reviewedAt`

### availabilitySlots

- `_id`
- `teacherId`
- `startTime`
- `endTime`
- `title`
- `note`
- `lockedStudentId`: empty means public slot
- `status`: `open`, `booked`, `closed`
- `appointmentId`
- `createdAt`

### makeupRequests

- `_id`
- `studentId`
- `teacherId`
- `startTime`
- `endTime`
- `durationMinutes`
- `reason`
- `status`: `pending`, `approved`, `rejected`
- `reviewerId`
- `reviewedAt`
- `createdAt`

### balanceLogs

- `_id`
- `studentId`
- `teacherId`
- `packageId`
- `type`: `package_credit`, `deduct`, `makeup_deduct`, `adjust`, `refund`
- `changeMinutes`
- `beforeMinutes`
- `afterMinutes`
- `refId`
- `operatorId`
- `note`
- `createdAt`

## 后续技术建议

- 使用微信云开发作为第一版后端，减少服务器部署成本。
- 将扣课逻辑放到云函数中，避免前端直接改余额。
- 敏感操作使用事务，确保课程记录、课时包余额、余额流水同时成功或同时失败。
- 前端只展示云端计算结果，不在本地直接决定最终余额。

