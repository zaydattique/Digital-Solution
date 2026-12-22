export const industryBriefs:Record<string,{heading:string;body:string}[]>={
 "retail-ecommerce":[
 {heading:"Connect catalogue and stock",body:"Map product variants, SKU ownership and stock updates before choosing a storefront integration. Define how reservations expire and how staff reconcile sales made in person."},
 {heading:"Plan checkout and fulfilment",body:"Specify delivery and collection options, payment confirmation, returns and order exceptions. A quote depends on catalogue size, existing APIs and the number of fulfilment workflows."},
 {heading:"Compare platform and custom development",body:"An established commerce platform can cover standard checkout and inventory. Consider custom work for contractual pricing, unusual order approvals or integrations that cannot be configured reliably."}],
 "healthcare-clinics":[
 {heading:"Separate information from patient records",body:"A public clinic website can explain services and appointment options without collecting medical histories. Identify any regulated data and access requirements before scoping a patient portal."},
 {heading:"Connect appointment availability",body:"Map practitioner schedules, cancellations, capacity and confirmation messages to the booking system. Confirm whether the existing provider offers a supported integration."},
 {heading:"Define access and acceptance",body:"Agree staff roles, audit requirements, retention and accessibility needs with the clinic. Integration complexity and security review influence the delivery plan and cost."}],
 "hospitality":[
 {heading:"Model reservations and ordering",body:"Identify whether the business needs table reservations, room availability or food ordering. Each has different capacity, cancellation and confirmation rules."},
 {heading:"Connect operational systems",body:"Review the existing point-of-sale and booking interfaces. Scope menu updates, order status and failure handling with the staff who operate them."},
 {heading:"Plan the first release",body:"Start with the highest-volume customer journey. Estimate work from locations, languages, payment requirements and available integration documentation."}],
 "local-services":[
 {heading:"Qualify enquiries",body:"Capture the job type, service area and information an estimator needs. Route requests to the right team and distinguish a requested visit from a confirmed booking."},
 {heading:"Connect quotes and schedules",body:"Map pricing rules, staff capacity and customer updates. An existing scheduling platform may cover standard appointments; bespoke rules may justify an integration."},
 {heading:"Scope the handover",body:"Agree who edits services and coverage, how enquiries are retained and how failed notifications are handled. Use example jobs to define acceptance criteria."}],
 "internal-operations":[
 {heading:"Map the current workflow",body:"Identify spreadsheet owners, approval steps, exceptions and reporting needs. Collect anonymised examples to establish data fields and migration rules."},
 {heading:"Choose an integration boundary",body:"Decide which system owns customer, inventory and finance records. Use stable identifiers and reconciliation for repeated imports or failed updates."},
 {heading:"Estimate a phased release",body:"Compare extending the current platform with a dedicated application. Role complexity, data quality, migration volume and integrations influence effort and timelines."}]
};
