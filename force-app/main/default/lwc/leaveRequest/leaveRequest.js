import { LightningElement, wire, api } from 'lwc';
import getLeaveRequests from '@salesforce/apex/LeaveRequestController.getLeaveRequests';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';

const COLUMNS = [
    { label: 'Request ID', fieldName: 'Name' },
    { label: 'User', fieldName: 'userName' },
    { label: 'From Date', fieldName: 'From_Date__c' },
    { label: 'To Date', fieldName: 'To_Date__c' },
    { label: 'Reason', fieldName: 'Reason__c' },
    { label: 'Status', fieldName: 'Status__c' },
    { label: 'Manager Comment', fieldName: 'Manager_Comment__c' },
    {
      type: 'button', typeAttributes: {
            label: 'Edit',
            name: 'Edit',
            title: 'Edit',
            value: 'Edit',
            disabled: { fieldName: 'isEditDisabled' }
        }
    }
]

export default class LeaveRequest extends LightningElement {
    leavesRequests = [];
    columns = COLUMNS;
    objectApiName = 'LeaveRequest__c';
    showModalPopup = false;
    recordId = '';
    leavesRequestsWireResult;

    @wire(getLeaveRequests)
    wiredLeaves(result) {
        this.leavesRequestsWireResult = result;
        if (result.data) {
            this.leavesRequests = result.data.map(a => ({
                ...a,
                userName: a.User__r.Name,
                isEditDisabled: a.Status__c != 'Pending'
            }))
        }
        if (result.error) {
            this.showToast('Error while fetching leave requests', 'Error', 'error');
            console.error(result.error);
        }
    }
    rowActionHandler(event) {
        this.showModalPopup = true;
        this.recordId = event.detail.row.Id;

    }
    get noRecordsFound() {
        return this.leavesRequests.length == 0;
    }

    popupCloseHandler() {
        this.showModalPopup = false;
    }
    successHandler() {
        this.showModalPopup = false;
        this.showToast('Data saved Successfully');
        this.refreshGrid();
    }
    @api
    refreshGrid() {
        refreshApex(this.leavesRequestsWireResult);
    }
    showToast(message, title = 'Success', variant = 'success') {
        const event = new ShowToastEvent({
            title,
            message,
            variant
        });
        this.dispatchEvent(event);
    }
}