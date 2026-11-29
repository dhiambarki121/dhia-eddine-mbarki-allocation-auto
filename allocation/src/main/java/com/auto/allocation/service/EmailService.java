package com.auto.allocation.service;

import com.auto.allocation.model.Allocation;
import com.auto.allocation.model.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendWelcomeEmail(User user) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("noreply@autoloc.tn");
            message.setTo(user.getEmail());
            message.setSubject("Bienvenue sur AutoLoc - Compte créé");
            message.setText(
                    "Bonjour " + user.getFullName() + ",\n\n" +
                    "Votre compte a bien été créé sur AutoLoc. Vous pouvez dès maintenant consulter le catalogue et soumettre vos demandes d'allocation de véhicules.\n\n" +
                    "Cordialement,\nL'équipe AutoLoc"
            );
            mailSender.send(message);
        } catch (Exception ex) {
            log.warn("Impossible d'envoyer l'email de bienvenue à {} : {}", user.getEmail(), ex.getMessage());
        }
    }

    public void sendAllocationStatusEmail(Allocation allocation) {
        try {
            User user = allocation.getUser();
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("noreply@autoloc.tn");
            message.setTo(user.getEmail());
            message.setSubject("Mise à jour de votre demande d'allocation #" + allocation.getId());

            String body = "Bonjour " + user.getFullName() + ",\n\n" +
                    "Le statut de votre demande pour le véhicule " +
                    allocation.getCar().getBrand() + " " + allocation.getCar().getModel() +
                    " (du " + allocation.getStartDate() + " au " + allocation.getEndDate() + ") " +
                    "est désormais : " + allocation.getStatus() + ".\n" +
                    "Montant total : " + allocation.getTotalPrice() + " TND.\n" +
                    (allocation.getAdminNote() != null && !allocation.getAdminNote().isBlank()
                            ? "Note de l'administrateur : " + allocation.getAdminNote() + "\n"
                            : "") +
                    "\nCordialement,\nL'équipe AutoLoc";

            message.setText(body);
            mailSender.send(message);
        } catch (Exception ex) {
            log.warn("Impossible d'envoyer l'email de statut d'allocation #{} : {}", allocation.getId(), ex.getMessage());
        }
    }
}
