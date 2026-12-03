/*
 * Dealer / distributor join form
 * Sends the Join form to the server.
 */
/* join */
$("#jb").onclick = function () {
  if (!$("#jn").value || !$("#jp").value) {
    $("#jm").textContent = "Enter name and phone.";
    return;
  }
  addInq({
    type: $("#jt").value,
    name: $("#jn").value,
    phone: $("#jp").value,
    item: "-",
    place: $("#jc").value || undefined,
  });
  $("#jm").textContent = "Received. We will call you.";
};
