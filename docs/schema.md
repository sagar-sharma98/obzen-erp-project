# Database Schema Notes

## Collections

### users
- `fullName`
- `email`
- `passwordHash`
- `role`
- `companyId`
- `employeeId`
- `isActive`

### companies
- `name`
- `email`
- `address`
- `contactNumber`
- `gstNumber`
- `adminUserId`
- `createdBy`

### employees
- `companyId`
- `employeeCode`
- `fullName`
- `email`
- `phoneNumber`
- `department`
- `designation`
- `joiningDate`
- `salary`
- `status`
- `userId`

### attendance
- `companyId`
- `employeeId`
- `date`
- `checkInTime`
- `checkOutTime`
- `status`
- `markedBy`

### tasks
- `companyId`
- `title`
- `description`
- `assignedTo`
- `assignedBy`
- `deadline`
- `priority`
- `status`

### leads
- `companyId`
- `customerName`
- `companyName`
- `phoneNumber`
- `email`
- `leadSource`
- `leadStatus`
- `notes`
- `createdBy`

### quotations
- `companyId`
- `customerName`
- `items`
- `subTotal`
- `taxTotal`
- `totalAmount`
- `validityDate`
- `status`
- `createdBy`

### invoices
- `companyId`
- `invoiceNumber`
- `customerName`
- `items`
- `subTotal`
- `taxTotal`
- `totalAmount`
- `paymentStatus`
- `issuedDate`
- `dueDate`
- `createdBy`

### payslips
- `companyId`
- `employeeId`
- `month`
- `year`
- `basicSalary`
- `allowances`
- `deductions`
- `workingDays`
- `leaveDays`
- `netSalary`
- `generatedBy`

## Relationships

- One `company` has many `employees`
- One `employee` maps to one `user` with role `EMPLOYEE`
- One `company` has one main admin `user` with role `COMPANY_ADMIN`
- Attendance, tasks, leads, quotations, invoices, and payslips are company scoped
- Super Admin is global and does not belong to a company
