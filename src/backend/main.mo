import Time "mo:core/Time";
import Text "mo:core/Text";
import Map "mo:core/Map";
import List "mo:core/List";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  type Category = {
    #package;
    #flight;
    #visa;
    #hotel;
  };

  type Status = {
    #cold;
    #interested;
    #travelLater;
    #itineraryShared;
    #confirmed;
  };

  type Lead = {
    id : Nat;
    name : Text;
    email : Text;
    phone : Text;
    travelDate : Time.Time;
    destination : Text;
    budget : Nat;
    pax : Nat;
    childCount : Nat;
    infantCount : Nat;
    category : Category;
    status : Status;
    assignedTo : Text;
    createdAt : Time.Time;
  };

  module Lead {
    public type Data = Lead;

    public func compare(lead1 : Data, lead2 : Data) : Order.Order {
      Nat.compare(lead1.id, lead2.id);
    };

    public func compareByCreatedAt(lead1 : Data, lead2 : Data) : Order.Order {
      Int.compare(lead1.createdAt, lead2.createdAt);
    };
  };

  type Note = {
    id : Nat;
    leadId : Nat;
    content : Text;
    createdAt : Time.Time;
    createdBy : Text;
  };

  module Note {
    public type Data = Note;

    public func compare(note1 : Data, note2 : Data) : Order.Order {
      Nat.compare(note1.id, note2.id);
    };

    public func compareByCreatedAt(note1 : Data, note2 : Data) : Order.Order {
      Int.compare(note1.createdAt, note2.createdAt);
    };
  };

  type Reminder = {
    id : Nat;
    leadId : Nat;
    message : Text;
    reminderDate : Time.Time;
    isDone : Bool;
  };

  module Reminder {
    public type Data = Reminder;

    public func compare(reminder1 : Data, reminder2 : Data) : Order.Order {
      Nat.compare(reminder1.id, reminder2.id);
    };

    public func compareByReminderDate(reminder1 : Data, reminder2 : Data) : Order.Order {
      Int.compare(reminder1.reminderDate, reminder2.reminderDate);
    };
  };

  type Task = {
    id : Nat;
    leadId : Nat;
    title : Text;
    isDone : Bool;
    createdAt : Time.Time;
  };

  module Task {
    public type Data = Task;

    public func compare(task1 : Data, task2 : Data) : Order.Order {
      Nat.compare(task1.id, task2.id);
    };

    public func compareByCreatedAt(task1 : Data, task2 : Data) : Order.Order {
      Int.compare(task1.createdAt, task2.createdAt);
    };
  };

  public type UserProfile = {
    username : Text;
    role : Text; // "admin" or "agent"
  };

  let leads = Map.empty<Nat, Lead>();
  let notes = Map.empty<Nat, Note>();
  let reminders = Map.empty<Nat, Reminder>();
  let tasks = Map.empty<Nat, Task>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  var leadIdCounter = 0;
  var noteIdCounter = 0;
  var reminderIdCounter = 0;
  var taskIdCounter = 0;

  // Authorization system with role-based access control
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Management

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Helper function to check if caller can access a lead
  private func canAccessLead(caller : Principal, lead : Lead) : Bool {
    if (AccessControl.isAdmin(accessControlState, caller)) {
      return true;
    };
    
    // Check if caller is the assigned agent
    switch (userProfiles.get(caller)) {
      case (?profile) {
        profile.username == lead.assignedTo;
      };
      case (null) { false };
    };
  };

  // Lead Management Functions

  public query ({ caller }) func getLead(id : Nat) : async Lead {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access leads");
    };

    switch (leads.get(id)) {
      case (?lead) {
        if (not canAccessLead(caller, lead)) {
          Runtime.trap("Unauthorized: You can only access leads assigned to you");
        };
        lead;
      };
      case (null) { Runtime.trap("Lead not found") };
    };
  };

  public query ({ caller }) func getAllLeads() : async [Lead] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can fetch all leads");
    };
    leads.values().toArray().sort();
  };

  public query ({ caller }) func getMyLeads() : async [Lead] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access leads");
    };

    switch (userProfiles.get(caller)) {
      case (?profile) {
        let filteredIter = leads.values().filter(
          func(lead : Lead) : Bool {
            lead.assignedTo == profile.username;
          }
        );
        filteredIter.toArray().sort();
      };
      case (null) {
        Runtime.trap("User profile not found");
      };
    };
  };

  public shared ({ caller }) func createLead(
    name : Text,
    email : Text,
    phone : Text,
    travelDate : Time.Time,
    destination : Text,
    budget : Nat,
    pax : Nat,
    childCount : Nat,
    infantCount : Nat,
    category : Category,
    status : Status,
    assignedTo : Text
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create leads");
    };

    let id = leadIdCounter;
    leadIdCounter += 1;

    let lead : Lead = {
      id;
      name;
      email;
      phone;
      travelDate;
      destination;
      budget;
      pax;
      childCount;
      infantCount;
      category;
      status;
      assignedTo;
      createdAt = Time.now();
    };

    leads.add(id, lead);
    id;
  };

  public shared ({ caller }) func updateLead(
    id : Nat,
    name : Text,
    email : Text,
    phone : Text,
    travelDate : Time.Time,
    destination : Text,
    budget : Nat,
    pax : Nat,
    childCount : Nat,
    infantCount : Nat,
    category : Category,
    status : Status,
    assignedTo : Text
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update leads");
    };

    switch (leads.get(id)) {
      case (?lead) {
        if (not canAccessLead(caller, lead)) {
          Runtime.trap("Unauthorized: You can only update leads assigned to you");
        };

        let updatedLead : Lead = {
          id;
          name;
          email;
          phone;
          travelDate;
          destination;
          budget;
          pax;
          childCount;
          infantCount;
          category;
          status;
          assignedTo;
          createdAt = lead.createdAt;
        };
        leads.add(id, updatedLead);
      };
      case (null) { Runtime.trap("Lead not found") };
    };
  };

  public shared ({ caller }) func deleteLead(id : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete leads");
    };
    switch (leads.get(id)) {
      case (?_lead) {
        leads.remove(id);
      };
      case (null) { Runtime.trap("Lead not found") };
    };
  };

  public shared ({ caller }) func assignLead(leadId : Nat, username : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can assign leads");
    };

    switch (leads.get(leadId)) {
      case (?lead) {
        let updatedLead : Lead = {
          id = lead.id;
          name = lead.name;
          email = lead.email;
          phone = lead.phone;
          travelDate = lead.travelDate;
          destination = lead.destination;
          budget = lead.budget;
          pax = lead.pax;
          childCount = lead.childCount;
          infantCount = lead.infantCount;
          category = lead.category;
          status = lead.status;
          assignedTo = username;
          createdAt = lead.createdAt;
        };
        leads.add(leadId, updatedLead);
      };
      case (null) { Runtime.trap("Lead not found") };
    };
  };

  // Notes Functions

  public shared ({ caller }) func addNote(leadId : Nat, content : Text, createdBy : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add notes");
    };

    switch (leads.get(leadId)) {
      case (null) { Runtime.trap("Lead not found") };
      case (?lead) {
        if (not canAccessLead(caller, lead)) {
          Runtime.trap("Unauthorized: You can only add notes to leads assigned to you");
        };

        let id = noteIdCounter;
        noteIdCounter += 1;
        let note : Note = {
          id;
          leadId;
          content;
          createdAt = Time.now();
          createdBy;
        };
        notes.add(id, note);
        id;
      };
    };
  };

  public query ({ caller }) func getNotes(leadId : Nat) : async [Note] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access notes");
    };

    switch (leads.get(leadId)) {
      case (null) { Runtime.trap("Lead not found") };
      case (?lead) {
        if (not canAccessLead(caller, lead)) {
          Runtime.trap("Unauthorized: You can only access notes for leads assigned to you");
        };

        let filteredNotes = notes.values().filter(
          func(note : Note) : Bool {
            note.leadId == leadId;
          }
        );
        filteredNotes.toArray().sort();
      };
    };
  };

  public shared ({ caller }) func deleteNote(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete notes");
    };

    switch (notes.get(id)) {
      case (?note) {
        switch (leads.get(note.leadId)) {
          case (?lead) {
            if (not canAccessLead(caller, lead)) {
              Runtime.trap("Unauthorized: You can only delete notes for leads assigned to you");
            };
            notes.remove(id);
          };
          case (null) { Runtime.trap("Associated lead not found") };
        };
      };
      case (null) { Runtime.trap("Note not found") };
    };
  };

  // Reminder Functions

  public shared ({ caller }) func addReminder(leadId : Nat, message : Text, reminderDate : Time.Time) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add reminders");
    };

    switch (leads.get(leadId)) {
      case (null) { Runtime.trap("Lead not found") };
      case (?lead) {
        if (not canAccessLead(caller, lead)) {
          Runtime.trap("Unauthorized: You can only add reminders to leads assigned to you");
        };

        let id = reminderIdCounter;
        reminderIdCounter += 1;
        let reminder : Reminder = {
          id;
          leadId;
          message;
          reminderDate;
          isDone = false;
        };
        reminders.add(id, reminder);
        id;
      };
    };
  };

  public query ({ caller }) func getReminders(leadId : Nat) : async [Reminder] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access reminders");
    };

    switch (leads.get(leadId)) {
      case (null) { Runtime.trap("Lead not found") };
      case (?lead) {
        if (not canAccessLead(caller, lead)) {
          Runtime.trap("Unauthorized: You can only access reminders for leads assigned to you");
        };

        let filteredReminders = reminders.values().filter(
          func(reminder : Reminder) : Bool {
            reminder.leadId == leadId;
          }
        );
        filteredReminders.toArray().sort();
      };
    };
  };

  public shared ({ caller }) func markReminderDone(reminderId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can mark reminders as done");
    };

    switch (reminders.get(reminderId)) {
      case (?reminder) {
        switch (leads.get(reminder.leadId)) {
          case (?lead) {
            if (not canAccessLead(caller, lead)) {
              Runtime.trap("Unauthorized: You can only mark reminders for leads assigned to you");
            };

            let updatedReminder : Reminder = {
              id = reminderId;
              leadId = reminder.leadId;
              message = reminder.message;
              reminderDate = reminder.reminderDate;
              isDone = true;
            };
            reminders.add(reminderId, updatedReminder);
          };
          case (null) { Runtime.trap("Associated lead not found") };
        };
      };
      case (null) { Runtime.trap("Reminder not found") };
    };
  };

  public shared ({ caller }) func deleteReminder(reminderId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete reminders");
    };

    switch (reminders.get(reminderId)) {
      case (?reminder) {
        switch (leads.get(reminder.leadId)) {
          case (?lead) {
            if (not canAccessLead(caller, lead)) {
              Runtime.trap("Unauthorized: You can only delete reminders for leads assigned to you");
            };
            reminders.remove(reminderId);
          };
          case (null) { Runtime.trap("Associated lead not found") };
        };
      };
      case (null) { Runtime.trap("Reminder not found") };
    };
  };

  // Task Functions

  public shared ({ caller }) func addTask(leadId : Nat, title : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add tasks");
    };

    switch (leads.get(leadId)) {
      case (null) { Runtime.trap("Lead not found") };
      case (?lead) {
        if (not canAccessLead(caller, lead)) {
          Runtime.trap("Unauthorized: You can only add tasks to leads assigned to you");
        };

        let id = taskIdCounter;
        taskIdCounter += 1;
        let task : Task = {
          id;
          leadId;
          title;
          isDone = false;
          createdAt = Time.now();
        };
        tasks.add(id, task);
        id;
      };
    };
  };

  public query ({ caller }) func getTasks(leadId : Nat) : async [Task] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access tasks");
    };

    switch (leads.get(leadId)) {
      case (null) { Runtime.trap("Lead not found") };
      case (?lead) {
        if (not canAccessLead(caller, lead)) {
          Runtime.trap("Unauthorized: You can only access tasks for leads assigned to you");
        };

        let filteredTasks = tasks.values().filter(
          func(task : Task) : Bool {
            task.leadId == leadId;
          }
        );
        filteredTasks.toArray().sort();
      };
    };
  };

  public shared ({ caller }) func toggleTask(taskId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can toggle tasks");
    };

    switch (tasks.get(taskId)) {
      case (?tas) {
        switch (leads.get(tas.leadId)) {
          case (?lead) {
            if (not canAccessLead(caller, lead)) {
              Runtime.trap("Unauthorized: You can only toggle tasks for leads assigned to you");
            };

            let updatedTask : Task = {
              id = taskId;
              leadId = tas.leadId;
              title = tas.title;
              isDone = not tas.isDone;
              createdAt = tas.createdAt;
            };
            tasks.add(taskId, updatedTask);
          };
          case (null) { Runtime.trap("Associated lead not found") };
        };
      };
      case (null) { Runtime.trap("Task not found") };
    };
  };

  public shared ({ caller }) func deleteTask(taskId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete tasks");
    };

    switch (tasks.get(taskId)) {
      case (?task) {
        switch (leads.get(task.leadId)) {
          case (?lead) {
            if (not canAccessLead(caller, lead)) {
              Runtime.trap("Unauthorized: You can only delete tasks for leads assigned to you");
            };
            tasks.remove(taskId);
          };
          case (null) { Runtime.trap("Associated lead not found") };
        };
      };
      case (null) { Runtime.trap("Task not found") };
    };
  };
};
